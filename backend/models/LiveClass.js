const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema(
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
      default: '',
      maxlength: 2000
    },

    meetingUrl: {
      type: String,
      required: true,
      trim: true
    },

    platform: {
      type: String,
      enum: ['Zoom', 'Google Meet', 'Microsoft Teams', 'YouTube Live', 'Other'],
      default: 'Other'
    },

    scheduledAt: {
      type: Date,
      required: true
    },

    duration: {
      type: Number,
      default: 60,
      min: 1
    },

    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed', 'cancelled'],
      default: 'scheduled'
    },

    attendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

liveClassSchema.index({ course: 1, scheduledAt: 1 });

module.exports =
  mongoose.models.LiveClass ||
  mongoose.model('LiveClass', liveClassSchema);