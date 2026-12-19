const express = require('express');
const multer = require('multer');

const router = express.Router();

const {
  createLesson,
  getCourseLessons,
  updateLesson,
  deleteLesson
} = require('../controllers/lessonController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const { storage } = require('../config/cloudinary');

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024,
    files: 11
  },
  fileFilter: (req, file, callback) => {
    const isVideo =
      file.fieldname === 'video' &&
      file.mimetype.startsWith('video/');

    const isPDF =
      file.fieldname === 'notes' &&
      file.mimetype === 'application/pdf';

    if (isVideo || isPDF) {
      return callback(null, true);
    }

    callback(
      new Error('Only video files and PDF notes are allowed.')
    );
  }
});

const lessonUpload = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'notes', maxCount: 10 }
]);

router.get('/course/:courseId', requireAuth, getCourseLessons);

router.post(
  '/',
  requireAuth,
  requireInstructor,
  lessonUpload,
  createLesson
);

router.put(
  '/:id',
  requireAuth,
  requireInstructor,
  lessonUpload,
  updateLesson
);

router.delete(
  '/:id',
  requireAuth,
  requireInstructor,
  deleteLesson
);

module.exports = router;