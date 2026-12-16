const express = require('express');
const {
  createClass,
  deleteClass,
  getClasses,
  updateClass,
} = require('../controllers/classController');
const { adminOnly, authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { salaSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/', authenticate, getClasses);
router.post('/', authenticate, adminOnly, validate(salaSchema), createClass);
router.put('/:id', authenticate, adminOnly, validate(salaSchema), updateClass);
router.delete('/:id', authenticate, adminOnly, deleteClass);

module.exports = router;
