const express = require('express');
const {
  createEquipmentReservation,
  deleteEquipmentReservation,
  getAllEquipmentReservations,
  updateEquipmentReservation,
} = require('../controllers/equipmentReservationController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const {
  createEquipmentReservationSchema,
  updateEquipmentReservationSchema,
} = require('../validators/schemas');

const router = express.Router();

router.post(
  '/',
  authenticate,
  validate(createEquipmentReservationSchema),
  createEquipmentReservation
);
router.get('/', authenticate, getAllEquipmentReservations);
router.delete('/:id', authenticate, deleteEquipmentReservation);
router.put(
  '/:id',
  authenticate,
  validate(updateEquipmentReservationSchema),
  updateEquipmentReservation
);

module.exports = router;
