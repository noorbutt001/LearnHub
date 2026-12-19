const requireInstructor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Please log in first.'
    });
  }

  if (!['instructor', 'admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Only instructors and administrators can perform this action.'
    });
  }

  next();
};

module.exports = requireInstructor;
