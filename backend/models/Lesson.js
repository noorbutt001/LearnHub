const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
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
      minlength: 3,
      maxlength: 150
    },

    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000
    },

    category: {
      type: String,
      default: 'General',
      trim: true
    },

    videoType: {
      type: String,
      enum: ['upload', 'youtube', 'external'],
      default: 'upload'
    },

    videoUrl: {
      type: String,
      required: true,
      trim: true
    },

    videoPublicId: {
      type: String,
      default: ''
    },

    notes: [
      {
        title: {
          type: String,
          required: true,
          trim: true
        },
        fileUrl: {
          type: String,
          required: true
        },
        publicId: {
          type: String,
          default: ''
        }
      }
    ],

    order: {
      type: Number,
      default: 1,
      min: 1
    },

    duration: {
      type: Number,
      default: 0,
      min: 0
    },

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

module.exports =
  mongoose.models.Lesson ||
  mongoose.model('Lesson', lessonSchema);