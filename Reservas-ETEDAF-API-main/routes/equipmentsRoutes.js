const express = require('express');
const {
  createEquipment,
  deleteEquipment,
  getEquipments,
  updateEquipment,
} = require('../controllers/equipmentController');
const { adminOnly, authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { equipmentSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/', authenticate, getEquipments);
router.post('/', authenticate, adminOnly, validate(equipmentSchema), createEquipment);
router.put('/:id', authenticate, adminOnly, validate(equipmentSchema), updateEquipment);
router.delete('/:id', authenticate, adminOnly, deleteEquipment);

module.exports = router;
