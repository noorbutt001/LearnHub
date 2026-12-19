
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 15
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    thumbnail: {
      type: String,
      default: ''
    },

    price: {
      type: Number,
      default: 0,
      min: 0
    },

    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },

    language: {
      type: String,
      default: 'English'
    },

    requirements: [{
      type: String,
      trim: true
    }],

    learningOutcomes: [{
      type: String,
      trim: true
    }],

    isPublished: {
      type: Boolean,
      default: true
    },

    students: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],

    totalEnrollments: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

courseSchema.index({
  title: 'text',
  description: 'text',
  category: 'text'
});

module.exports =
  mongoose.models.Course || mongoose.model('Course', courseSchema);
