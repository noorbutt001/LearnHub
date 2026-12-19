const express = require('express');

const router = express.Router();

const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const requireAdmin = require('../middleware/adminMiddleware');

router.get('/', getCategories);

router.post('/', requireAuth, requireInstructor, createCategory);

router.put('/:id', requireAuth, requireAdmin, updateCategory);

router.delete('/:id', requireAuth, requireAdmin, deleteCategory);

module.exports = router;