const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500
    },

    image: {
      type: String,
      default: ''
    },

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

categorySchema.index({ name: 1 });

module.exports =
  mongoose.models.Category ||
  mongoose.model('Category', categorySchema);