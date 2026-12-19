const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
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

    enrolledAt: {
      type: Date,
      default: Date.now
    },

    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson'
      }
    ],

    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    lastAccessedAt: {
      type: Date,
      default: Date.now
    },

    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active'
    }
  },
  { timestamps: true }
);

enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Enrollment ||
  mongoose.model('Enrollment', enrollmentSchema);