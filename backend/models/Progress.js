const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },

    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true
    },

    isCompleted: {
      type: Boolean,
      default: false
    },

    watchedSeconds: {
      type: Number,
      default: 0,
      min: 0
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

progressSchema.index(
  { student: 1, lesson: 1 },
  { unique: true }
);

progressSchema.index({ student: 1, course: 1 });

module.exports =
  mongoose.models.Progress ||
  mongoose.model('Progress', progressSchema);