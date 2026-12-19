const {
  Course,
  Enrollment,
  Lesson,
  Assignment,
  LiveClass,
  Progress,
  User
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

exports.getInstructorDashboard = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;

  const courses = await Course.find({
    instructor: instructorId
  }).select('_id title category isPublished totalEnrollments');

  const courseIds = courses.map((course) => course._id);

  const [
    totalStudents,
    totalLessons,
    totalAssignments,
    totalLiveClasses,
    upcomingLiveClasses,
    recentEnrollments,
    assignmentSubmissions
  ] = await Promise.all([
    Enrollment.countDocuments({
      course: { $in: courseIds },
      status: { $in: ['active', 'completed'] }
    }),

    Lesson.countDocuments({
      course: { $in: courseIds }
    }),

    Assignment.countDocuments({
      course: { $in: courseIds }
    }),

    LiveClass.countDocuments({
      course: { $in: courseIds }
    }),

    LiveClass.find({
      course: { $in: courseIds },
      status: 'scheduled',
      scheduledAt: { $gte: new Date() }
    })
      .populate('course', 'title')
      .sort({ scheduledAt: 1 })
      .limit(5),

    Enrollment.find({
      course: { $in: courseIds }
    })
      .populate('student', 'name email avatar')
      .populate('course', 'title')
      .sort({ enrolledAt: -1 })
      .limit(10),

    Assignment.aggregate([
      {
        $match: {
          course: { $in: courseIds }
        }
      },
      {
        $project: {
          submissionCount: { $size: '$submissions' }
        }
      },
      {
        $group: {
          _id: null,
          totalSubmissions: { $sum: '$submissionCount' }
        }
      }
    ])
  ]);

  const uniqueStudentIds = await Enrollment.distinct('student', {
    course: { $in: courseIds },
    status: { $in: ['active', 'completed'] }
  });

  const activeStudents = await User.countDocuments({
    _id: { $in: uniqueStudentIds },
    isActive: true
  });

  const totalSubmissions =
    assignmentSubmissions[0]?.totalSubmissions || 0;

  return res.status(200).json({
    success: true,
    statistics: {
      totalCourses: courses.length,
      publishedCourses: courses.filter((course) => course.isPublished).length,
      totalStudents,
      activeStudents,
      totalLessons,
      totalAssignments,
      totalLiveClasses,
      totalSubmissions
    },
    courses,
    upcomingLiveClasses,
    recentEnrollments
  });
});

exports.getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const enrollments = await Enrollment.find({
    student: studentId
  })
    .populate('course')
    .sort({ lastAccessedAt: -1, enrolledAt: -1 });

  const courseIds = enrollments
    .filter((enrollment) => enrollment.course)
    .map((enrollment) => enrollment.course._id);

  const [
    totalLessons,
    completedLessons,
    assignments,
    upcomingLiveClasses
  ] = await Promise.all([
    Lesson.countDocuments({
      course: { $in: courseIds },
      isPublished: true
    }),

    Progress.countDocuments({
      student: studentId,
      isCompleted: true
    }),

    Assignment.find({
      course: { $in: courseIds },
      isPublished: true
    })
      .populate('course', 'title')
      .sort({ dueDate: 1 })
      .limit(10),

    LiveClass.find({
      course: { $in: courseIds },
      status: 'scheduled',
      scheduledAt: { $gte: new Date() }
    })
      .populate('course', 'title')
      .sort({ scheduledAt: 1 })
      .limit(5)
  ]);

  const activeEnrollments = enrollments.filter(
    (enrollment) => enrollment.status === 'active'
  );

  const completedCourses = enrollments.filter(
    (enrollment) => enrollment.status === 'completed'
  );

  const averageProgress = enrollments.length
    ? Math.round(
        enrollments.reduce(
          (sum, enrollment) => sum + (enrollment.progress || 0),
          0
        ) / enrollments.length
      )
    : 0;

  return res.status(200).json({
    success: true,
    statistics: {
      totalCourses: enrollments.length,
      activeCourses: activeEnrollments.length,
      completedCourses: completedCourses.length,
      totalLessons,
      completedLessons,
      averageProgress
    },
    enrollments,
    assignments,
    upcomingLiveClasses
  });
});