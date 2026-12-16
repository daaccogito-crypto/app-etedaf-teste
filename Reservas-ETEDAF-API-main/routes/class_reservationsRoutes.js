const express = require('express');
const {
  createReservation,
  getAllReservations,
  deleteReservation,
  updateReservation,
} = require('../controllers/class_reservationsController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { createReservationSchema, updateReservationSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/', authenticate, validate(createReservationSchema), createReservation);
router.get('/', authenticate, getAllReservations);
router.delete('/:id', authenticate, deleteReservation);
router.put('/:id', authenticate, validate(updateReservationSchema), updateReservation);

module.exports = router;
