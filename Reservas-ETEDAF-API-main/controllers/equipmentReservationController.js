const equipmentRepository = require('../repositories/equipmentRepository');
const equipmentReservationRepository = require('../repositories/equipmentReservationRepository');
const userRepository = require('../repositories/userRepository');
const { normalizeReservationTimes } = require('../utils/reservationUtils');

const CONFLICT_MESSAGE =
  'Um ou mais equipamentos selecionados já estão reservados em um dos horários escolhidos.';

const createEquipmentReservation = async (req, res) => {
  const { date, time, projectorId, speakerId, createdAt } = req.body;

  try {
    const teacherId = req.user.id;
    const user = await userRepository.findById(teacherId);
    const userRole = user?.role || null;

    if (userRole !== 'teacher' && userRole !== 'admin') {
      return res.status(403).json({ error: 'Somente professores podem criar reservas.' });
    }

    const requestedTimes = [...new Set(normalizeReservationTimes(time))];
    if (!requestedTimes.length) {
      return res.status(400).json({ error: 'Selecione ao menos um horário válido.' });
    }

    if (projectorId) {
      const projector = await equipmentRepository.findById(projectorId);
      if (!projector) {
        return res.status(404).json({
          error: 'Projetor não encontrado.',
          message: 'Projetor não encontrado.',
        });
      }
      if (projector.type !== 'projector') {
        return res.status(400).json({
          error: 'O equipamento selecionado não é um projetor.',
          message: 'O equipamento selecionado não é um projetor.',
        });
      }
      if (projector.active !== 1) {
        return res.status(409).json({
          error: 'Este projetor está em manutenção e não aceita novas reservas.',
          message: 'Este projetor está em manutenção e não aceita novas reservas.',
        });
      }
    }

    if (speakerId) {
      const speaker = await equipmentRepository.findById(speakerId);
      if (!speaker) {
        return res.status(404).json({
          error: 'Caixa de som não encontrada.',
          message: 'Caixa de som não encontrada.',
        });
      }
      if (speaker.type !== 'speaker') {
        return res.status(400).json({
          error: 'O equipamento selecionado não é uma caixa de som.',
          message: 'O equipamento selecionado não é uma caixa de som.',
        });
      }
      if (speaker.active !== 1) {
        return res.status(409).json({
          error: 'Esta caixa de som está em manutenção e não aceita novas reservas.',
          message: 'Esta caixa de som está em manutenção e não aceita novas reservas.',
        });
      }
    }

    const equipmentIds = [projectorId, speakerId].filter((id) => id !== null && id !== undefined);
    const occupiedSlots = await equipmentReservationRepository.findOccupiedSlotsByDate(date);
    const hasConflict = occupiedSlots.some(
      (occupied) =>
        equipmentIds.includes(Number(occupied.equipmentId)) &&
        requestedTimes.includes(occupied.slot)
    );

    if (hasConflict) {
      return res.status(409).json({
        error: CONFLICT_MESSAGE,
        message: CONFLICT_MESSAGE,
      });
    }

    const timestamp = createdAt || new Date().toISOString().replace('T', ' ').slice(0, 19);
    const result = await equipmentReservationRepository.create({
      date,
      times: requestedTimes,
      teacherId,
      projectorId: projectorId ?? null,
      speakerId: speakerId ?? null,
      createdAt: timestamp,
    });

    if (!result.rowsAffected) {
      return res.status(500).json({ error: 'Erro ao criar a reserva de equipamento.' });
    }

    return res.status(201).json({ message: 'Reserva de equipamento criada com sucesso!' });
  } catch (error) {
    if (error?.isSlotConflict) {
      return res.status(409).json({
        error: CONFLICT_MESSAGE,
        message: CONFLICT_MESSAGE,
      });
    }
    return res.status(500).json({ error: 'Erro ao criar reserva de equipamento.' });
  }
};

const getAllEquipmentReservations = async (req, res) => {
  try {
    const { date, from, to, month, mine } = req.query;
    const teacherId = mine === 'true' ? req.user.id : undefined;

    const rows = await equipmentReservationRepository.findAll({
      date,
      from,
      to,
      month,
      teacherId,
    });

    return res.status(200).json(rows);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar reservas de equipamentos.' });
  }
};

const updateEquipmentReservation = async (req, res) => {
  const id = Number(req.params.id);
  const { time } = req.body;

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'ID inválido.' });
  }

  const normalizedTimes = [...new Set(normalizeReservationTimes(time))];
  if (!normalizedTimes.length) {
    return res.status(400).json({ message: 'Horário inválido.' });
  }

  try {
    const reservation = await equipmentReservationRepository.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reserva não encontrada.' });
    }

    const isOwner = reservation.teacherId === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Você não pode editar esta reserva.' });
    }

    const equipmentIds = [reservation.projectorId, reservation.speakerId].filter(
      (eqId) => eqId !== null && eqId !== undefined
    );
    const occupiedSlots = await equipmentReservationRepository.findOccupiedSlotsByDate(
      reservation.date
    );
    const hasConflict = occupiedSlots.some(
      (occupied) =>
        Number(occupied.reservationId) !== id &&
        equipmentIds.includes(Number(occupied.equipmentId)) &&
        normalizedTimes.includes(occupied.slot)
    );

    if (hasConflict) {
      return res.status(409).json({
        error: CONFLICT_MESSAGE,
        message: CONFLICT_MESSAGE,
      });
    }

    const updateResult = await equipmentReservationRepository.updateTime(id, {
      date: reservation.date,
      times: normalizedTimes,
      projectorId: reservation.projectorId,
      speakerId: reservation.speakerId,
      updatedBy: req.user.id,
    });
    if (!updateResult.rowsAffected) {
      return res.status(500).json({ message: 'Erro ao atualizar reserva.' });
    }

    return res.status(200).json({ message: 'Reserva de equipamento atualizada com sucesso!' });
  } catch (error) {
    if (error?.isSlotConflict) {
      return res.status(409).json({
        error: CONFLICT_MESSAGE,
        message: CONFLICT_MESSAGE,
      });
    }
    return res.status(500).json({ message: 'Erro ao atualizar reserva.' });
  }
};

const deleteEquipmentReservation = async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'ID inválido.' });
  }

  try {
    const reservation = await equipmentReservationRepository.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reserva não encontrada.' });
    }

    const isOwner = reservation.teacherId === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Você não pode excluir esta reserva.' });
    }

    const deleteResult = await equipmentReservationRepository.deleteById(id, {
      reservation,
      cancelledBy: req.user.id,
    });
    if (!deleteResult.rowsAffected) {
      return res.status(500).json({ message: 'Erro ao excluir reserva.' });
    }

    return res.status(200).json({ message: 'Reserva de equipamento excluída com sucesso!' });
  } catch {
    return res.status(500).json({ message: 'Erro ao excluir reserva.' });
  }
};

module.exports = {
  createEquipmentReservation,
  deleteEquipmentReservation,
  getAllEquipmentReservations,
  updateEquipmentReservation,
};
