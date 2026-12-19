const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    attachmentUrl: {
      type: String,
      default: ''
    },

    attachmentPublicId: {
      type: String,
      default: ''
    },

    dueDate: {
      type: Date,
      required: true
    },

    totalMarks: {
      type: Number,
      default: 100,
      min: 1
    },

    submissions: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },

        text: {
          type: String,
          default: '',
          maxlength: 10000
        },

        fileUrl: {
          type: String,
          default: ''
        },

        filePublicId: {
          type: String,
          default: ''
        },

        submittedAt: {
          type: Date,
          default: Date.now
        },

        marks: {
          type: Number,
          min: 0,
          default: null
        },

        feedback: {
          type: String,
          default: '',
          maxlength: 3000
        },

        status: {
          type: String,
          enum: ['submitted', 'graded', 'late'],
          default: 'submitted'
        },

        gradedAt: {
          type: Date,
          default: null
        }
      }
    ],

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

assignmentSchema.index({ course: 1, dueDate: 1 });

module.exports =
  mongoose.models.Assignment ||
  mongoose.model('Assignment', assignmentSchema);