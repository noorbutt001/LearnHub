const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    messageType: {
      type: String,
      enum: ['text', 'system'],
      default: 'text'
    },

    isEdited: {
      type: Boolean,
      default: false
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

chatMessageSchema.index({ course: 1, createdAt: -1 });

module.exports =
  mongoose.models.ChatMessage ||
  mongoose.model('ChatMessage', chatMessageSchema);