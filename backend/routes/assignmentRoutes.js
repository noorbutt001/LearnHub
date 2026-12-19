const express = require('express');
const multer = require('multer');

const router = express.Router();

const {
  createAssignment,
  getCourseAssignments,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  getMySubmissions,
  deleteAssignment
} = require('../controllers/assignmentController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const requireStudent = require('../middleware/studentMiddleware');

const { storage } = require('../config/cloudinary');

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1
  },
  fileFilter: (req, file, callback) => {
    if (file.mimetype === 'application/pdf') {
      return callback(null, true);
    }

    callback(new Error('Only PDF files are allowed.'));
  }
});

router.use(requireAuth);

router.get('/my-submissions', requireStudent, getMySubmissions);

router.get('/course/:courseId', getCourseAssignments);

router.post(
  '/',
  requireInstructor,
  upload.single('attachment'),
  createAssignment
);

router.post(
  '/:id/submit',
  requireStudent,
  upload.single('file'),
  submitAssignment
);

router.get(
  '/:id/submissions',
  requireInstructor,
  getAssignmentSubmissions
);

router.put(
  '/:id/submissions/:submissionId/grade',
  requireInstructor,
  gradeSubmission
);

router.delete(
  '/:id',
  requireInstructor,
  deleteAssignment
);

module.exports = router;