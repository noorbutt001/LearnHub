const { Category, Course } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.getCategories = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user?.role !== 'admin' && req.user?.role !== 'instructor') {
    filter.isActive = true;
  }

  const categories = await Category.find(filter)
    .populate('createdBy', 'name')
    .sort({ name: 1 });

  return res.status(200).json({
    success: true,
    categories
  });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Category name is required.'
    });
  }

  const normalizedName = name.trim();

  if (normalizedName.length > 80) {
    return res.status(400).json({
      success: false,
      message: 'Category name cannot exceed 80 characters.'
    });
  }

  const existingCategory = await Category.findOne({
    name: { $regex: `^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
  });

  if (existingCategory) {
    return res.status(409).json({
      success: false,
      message: 'A category with this name already exists.'
    });
  }

  const category = await Category.create({
    name: normalizedName,
    description: description || '',
    image: image || '',
    createdBy: req.user._id
  });

  return res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category
  });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found.'
    });
  }

  const { name, description, image, isActive } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Category name must contain 1 to 80 characters.'
      });
    }

    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: {
        $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i'
      }
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Another category already uses this name.'
      });
    }

    category.name = name.trim();
  }

  if (description !== undefined) {
    category.description = description;
  }

  if (image !== undefined) {
    category.image = image;
  }

  if (isActive !== undefined) {
    category.isActive = isActive === true || isActive === 'true';
  }

  await category.save();

  return res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category
  });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found.'
    });
  }

  const linkedCourses = await Course.countDocuments({
    category: category.name
  });

  if (linkedCourses > 0) {
    return res.status(400).json({
      success: false,
      message: `This category is used by ${linkedCourses} course(s). Deactivate it instead of deleting it.`
    });
  }

  await category.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Category deleted successfully.'
  });
});