const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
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

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    attachments: [
      {
        title: { type: String, trim: true },
        fileUrl: { type: String, required: true },
        publicId: { type: String, default: '' }
      }
    ],

    isPinned: {
      type: Boolean,
      default: false
    },

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

announcementSchema.index({ course: 1, createdAt: -1 });

module.exports =
  mongoose.models.Announcement ||
  mongoose.model('Announcement', announcementSchema);