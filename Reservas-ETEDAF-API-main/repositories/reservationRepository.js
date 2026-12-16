const db = require('../config/dbTurso');

async function findById(id) {
  const result = await db.execute({
    sql: `
      SELECT id, classId, date, time, teacherId, subject, classYear, objective, createdAt
      FROM class_reservations
      WHERE id = ?
    `,
    args: [id],
  });
  return result.rows[0] || null;
}

async function findByClassAndDate(classId, date) {
  const result = await db.execute({
    sql: `
      SELECT id, time
      FROM class_reservations
      WHERE classId = ? AND date = ?
    `,
    args: [classId, date],
  });
  return result.rows || [];
}

async function create({
  classId,
  date,
  time,
  teacherId,
  subject,
  classYear,
  objective,
  createdAt,
}) {
  return db.execute({
    sql: `
      INSERT INTO class_reservations (classId, date, time, teacherId, subject, classYear, objective, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [classId, date, time, teacherId, subject, classYear, objective, createdAt],
  });
}

async function findAll({ date, classId, from, to, month, teacherId } = {}) {
  const filters = [];
  const args = [];

  if (date) {
    filters.push('cr.date = ?');
    args.push(date);
  }

  if (classId) {
    filters.push('cr.classId = ?');
    args.push(Number(classId));
  }

  if (month && /^\d{4}-\d{2}$/.test(month)) {
    filters.push('cr.date >= ? AND cr.date <= ?');
    args.push(`${month}-01`, `${month}-31`);
  }

  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    filters.push('cr.date >= ?');
    args.push(from);
  }

  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    filters.push('cr.date <= ?');
    args.push(to);
  }

  if (teacherId) {
    filters.push('cr.teacherId = ?');
    args.push(Number(teacherId));
  }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const result = await db.execute({
    sql: `
      SELECT
        cr.id,
        cr.classId,
        cr.date,
        cr.time,
        cr.teacherId,
        cr.subject,
        cr.classYear,
        cr.objective,
        cr.createdAt,
        u.name AS teacherName,
        c.name AS className
      FROM class_reservations cr
      LEFT JOIN users u ON u.id = cr.teacherId
      LEFT JOIN classes c ON c.id = cr.classId
      ${whereClause}
      ORDER BY cr.date ASC, cr.classId ASC, cr.time ASC
    `,
    args,
  });

  return result.rows || [];
}

async function updateTime(id, time) {
  return db.execute({
    sql: 'UPDATE class_reservations SET time = ? WHERE id = ?',
    args: [time, id],
  });
}

async function deleteById(id) {
  return db.execute({
    sql: 'DELETE FROM class_reservations WHERE id = ?',
    args: [id],
  });
}

async function countByClassId(classId) {
  const result = await db.execute({
    sql: 'SELECT COUNT(*) AS total FROM class_reservations WHERE classId = ?',
    args: [classId],
  });
  return Number(result.rows[0]?.total || 0);
}

module.exports = {
  countByClassId,
  create,
  deleteById,
  findAll,
  findByClassAndDate,
  findById,
  updateTime,
};
