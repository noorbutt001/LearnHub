import './StudentDashboard.css';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Clock, Award, PlayCircle, Search, TrendingUp,
  GraduationCap, CalendarDays, MessageCircle, Send, X,
  FileText, Upload, CheckCircle, AlertCircle, ShoppingCart,
  ClipboardList, RefreshCw, ExternalLink, Menu
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { connectSocket, disconnectSocket } from '../services/socket';

export default function StudentDashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [assignmentText, setAssignmentText] = useState({});
  const [assignmentFiles, setAssignmentFiles] = useState({});
  const [submitting, setSubmitting] = useState('');

  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const getCourse = (item) => item?.course || item;

  const getCourseId = (item) => {
    const course = getCourse(item);
    return course?._id || course?.id || '';
  };

  const getProgress = (item) => {
    const value = Number(
      item?.progress ??
      item?.completionPercentage ??
      item?.course?.progress ??
      0
    );

    return Math.min(100, Math.max(0, value));
  };

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [dashboardResponse, coursesResponse, submissionResponse] =
        await Promise.all([
          api.get('/dashboard/student'),
          api.get('/courses/my-courses'),
          api.get('/assignments/my-submissions')
        ]);

      setDashboard(
        dashboardResponse.data.dashboard ||
        dashboardResponse.data.data ||
        dashboardResponse.data
      );

      const courseData =
        coursesResponse.data.courses ||
        coursesResponse.data.data?.courses ||
        coursesResponse.data.data ||
        [];

      const normalizedCourses = Array.isArray(courseData)
        ? courseData
        : [];

      setCourses(normalizedCourses);

      const submissionData =
        submissionResponse.data.submissions || [];

      setSubmissions(
        Array.isArray(submissionData) ? submissionData : []
      );

      const assignmentRequests = normalizedCourses
        .map((item) => getCourseId(item))
        .filter(Boolean)
        .map((courseId) =>
          api.get(`/assignments/course/${courseId}`)
            .then((response) => response.data.assignments || [])
            .catch(() => [])
        );

      const assignmentResults = await Promise.all(assignmentRequests);

      const allAssignments = assignmentResults.flat();

      setAssignments(allAssignments);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [chatMessages]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  const getSubmission = (assignmentId) => {
    return submissions.find(
      (item) => String(item.assignmentId) === String(assignmentId)
    );
  };

  const openChat = async (course) => {
    const courseId = course?._id || course?.id;

    if (!courseId) {
      setChatError('Invalid course.');
      return;
    }

    setSelectedCourse(course);
    setActiveTab('chat');
    setChatMessages([]);
    setChatError('');
    setChatLoading(true);

    try {
      const response = await api.get(`/chat/${courseId}/messages`);

      const messages =
        response.data.messages ||
        response.data.data?.messages ||
        [];

      setChatMessages(Array.isArray(messages) ? messages : []);

      const socket = connectSocket();
      socketRef.current = socket;

      socket.off('new-message');
      socket.on('connect', () => setSocketConnected(true));
      socket.on('disconnect', () => setSocketConnected(false));

      socket.on('connect_error', (err) => {
        setChatError(err.message || 'Unable to connect to live chat.');
      });

      socket.on('new-message', (message) => {
        setChatMessages((previous) => {
          if (previous.some((item) => item._id === message._id)) {
            return previous;
          }
          return [...previous, message];
        });
      });

      const joinCourse = () => {
        socket.emit('join-course', courseId, (result) => {
          if (!result?.success) {
            setChatError(result?.message || 'Unable to join course chat.');
          } else {
            setSocketConnected(true);
            setChatError('');
          }
        });
      };

      if (socket.connected) {
        joinCourse();
      } else {
        socket.once('connect', joinCourse);
      }
    } catch (err) {
      setChatError(getErrorMessage(err));
    } finally {
      setChatLoading(false);
    }
  };

  const sendChatMessage = (event) => {
    event.preventDefault();

    const message = chatInput.trim();
    const courseId = selectedCourse?._id || selectedCourse?.id;
    const socket = socketRef.current;

    if (!message || !socket || !socket.connected || !courseId) {
      setChatError('Connect to the course chat before sending a message.');
      return;
    }

    socket.emit('send-message', { courseId, message }, (result) => {
      if (!result?.success) {
        setChatError(result?.message || 'Message could not be sent.');
      } else {
        setChatInput('');
        setChatError('');
      }
    });
  };

  const submitAssignment = async (assignment) => {
    const assignmentId = assignment._id;
    const text = assignmentText[assignmentId] || '';
    const file = assignmentFiles[assignmentId];

    if (!text.trim() && !file) {
      setNotice('Write an answer or select a PDF file.');
      return;
    }

    if (file && file.type !== 'application/pdf') {
      setNotice('Only PDF files are allowed.');
      return;
    }

    if (file && file.size > 20 * 1024 * 1024) {
      setNotice('PDF file must be smaller than 20 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('text', text);

    if (file) {
      formData.append('file', file);
    }

    try {
      setSubmitting(assignmentId);
      setNotice('');

      await api.post(`/assignments/${assignmentId}/submit`, formData);

      setNotice('Assignment submitted successfully!');

      setAssignmentText((previous) => ({
        ...previous,
        [assignmentId]: ''
      }));

      setAssignmentFiles((previous) => ({
        ...previous,
        [assignmentId]: null
      }));

      await loadDashboard();
    } catch (err) {
      setNotice(getErrorMessage(err));
    } finally {
      setSubmitting('');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'No due date';

    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getAssignmentStatus = (assignment) => {
    const submission = getSubmission(assignment._id);

    if (submission?.submission?.status) {
      return submission.submission.status;
    }

    if (new Date(assignment.dueDate) < new Date()) {
      return 'overdue';
    }

    return 'pending';
  };

  const completedLessons = dashboard?.completedLessons ?? 0;
  const completedCourses = dashboard?.completedCourses ?? 0;

  const overallProgress = Math.round(
    dashboard?.overallProgress ??
    dashboard?.averageProgress ??
    0
  );

  const pendingAssignments = assignments.filter((item) => {
    const status = getAssignmentStatus(item);
    return status === 'pending' || status === 'overdue';
  }).length;

  if (loading) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-loading">
          <RefreshCw className="dashboard-spin" size={28} />
          <p>Preparing your learning dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              STUDENT LEARNING SPACE
            </span>

            <h1>
              Welcome back, {user?.name || 'Student'}!
            </h1>

            <p>
              Your learning journey continues here. Explore courses,
              complete assignments and track your achievements.
            </p>
          </div>

          <Link to="/courses" className="dashboard-primary-button">
            <Search size={18} />
            Explore Courses
          </Link>
        </section>

        {error && (
          <div className="dashboard-error">
            <AlertCircle size={19} />
            {error}
            <button onClick={loadDashboard}>Retry</button>
          </div>
        )}

        {notice && (
          <div className="dashboard-error dashboard-notice">
            <span>{notice}</span>
            <button onClick={() => setNotice('')}>
              <X size={17} />
            </button>
          </div>
        )}

        <nav className="student-dashboard-nav">
          {[
            { id: 'overview', label: 'Overview', icon: GraduationCap },
            { id: 'courses', label: 'My Courses', icon: BookOpen },
            { id: 'assignments', label: 'Assignments', icon: ClipboardList },
            { id: 'chat', label: 'Live Chat', icon: MessageCircle },
            { id: 'cart', label: 'Course Cart', icon: ShoppingCart },
            { id: 'quizzes', label: 'Quizzes', icon: Award }
          ].map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={activeTab === tab.id ? 'active' : ''}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                {tab.label}
                {tab.id === 'assignments' && pendingAssignments > 0 && (
                  <span className="student-nav-count">
                    {pendingAssignments}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {activeTab === 'overview' && (
          <>
            <section className="dashboard-stats">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <BookOpen size={23} />
                </div>
                <div>
                  <span>Enrolled Courses</span>
                  <strong>
                    {dashboard?.totalCourses ??
                      dashboard?.enrolledCourses ??
                      courses.length}
                  </strong>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <PlayCircle size={23} />
                </div>
                <div>
                  <span>Completed Lessons</span>
                  <strong>{completedLessons}</strong>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <TrendingUp size={23} />
                </div>
                <div>
                  <span>Overall Progress</span>
                  <strong>{overallProgress}%</strong>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <Award size={23} />
                </div>
                <div>
                  <span>Completed Courses</span>
                  <strong>{completedCourses}</strong>
                </div>
              </div>
            </section>

            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>My Learning</h2>
                  <p>Continue from where you left off.</p>
                </div>

                <button
                  className="student-text-button"
                  onClick={() => setActiveTab('courses')}
                >
                  View all courses →
                </button>
              </div>

              {courses.length === 0 ? (
                <div className="dashboard-empty">
                  <GraduationCap size={42} />
                  <h3>You haven't enrolled in any courses yet.</h3>
                  <p>Explore available courses and start learning.</p>
                  <Link to="/courses" className="dashboard-primary-button">
                    Find a Course
                  </Link>
                </div>
              ) : (
                <div className="student-course-grid">
                  {courses.slice(0, 3).map((item) => {
                    const course = getCourse(item);
                    const courseId = getCourseId(item);
                    const progress = getProgress(item);

                    return (
                      <article
                        className="student-course-card"
                        key={courseId || course.title}
                      >
                        <div className="student-course-image">
                          {course.thumbnail ? (
                            <img
                              src={course.thumbnail}
                              alt={course.title}
                            />
                          ) : (
                            <div className="student-course-placeholder">
                              <BookOpen size={38} />
                            </div>
                          )}
                        </div>

                        <div className="student-course-content">
                          <span className="student-course-category">
                            {course.category?.name ||
                              course.category ||
                              'General'}
                          </span>

                          <h3>{course.title}</h3>

                          <p>
                            {course.description ||
                              'Continue your learning journey.'}
                          </p>

                          <div className="student-progress-heading">
                            <span>Your progress</span>
                            <strong>{Math.round(progress)}%</strong>
                          </div>

                          <div className="student-progress-track">
                            <div
                              className="student-progress-fill"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <Link
                            to={`/courses/${courseId}`}
                            className="student-course-button"
                          >
                            Continue Learning
                            <PlayCircle size={17} />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="student-dashboard-extra-grid">
              <button onClick={() => setActiveTab('assignments')}>
                <ClipboardList size={25} />
                <strong>Assignments</strong>
                <span>{pendingAssignments} pending tasks</span>
              </button>

              <button onClick={() => setActiveTab('chat')}>
                <MessageCircle size={25} />
                <strong>Live Course Chat</strong>
                <span>Talk with your course community</span>
              </button>

              <button onClick={() => setActiveTab('courses')}>
                <TrendingUp size={25} />
                <strong>Learning Progress</strong>
                <span>Review your enrolled courses</span>
              </button>
            </section>
          </>
        )}

        {activeTab === 'courses' && (
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>My Courses</h2>
                <p>All your enrolled learning programs.</p>
              </div>

              <Link to="/courses">Explore more →</Link>
            </div>

            {courses.length === 0 ? (
              <div className="dashboard-empty">
                <BookOpen size={42} />
                <h3>No enrolled courses yet</h3>
                <Link to="/courses" className="dashboard-primary-button">
                  Browse Courses
                </Link>
              </div>
            ) : (
              <div className="student-course-grid">
                {courses.map((item) => {
                  const course = getCourse(item);
                  const courseId = getCourseId(item);
                  const progress = getProgress(item);

                  return (
                    <article
                      className="student-course-card"
                      key={courseId || course.title}
                    >
                      <div className="student-course-image">
                        {course.thumbnail ? (
                          <img src={course.thumbnail} alt={course.title} />
                        ) : (
                          <div className="student-course-placeholder">
                            <BookOpen size={38} />
                          </div>
                        )}
                      </div>

                      <div className="student-course-content">
                        <span className="student-course-category">
                          {course.category?.name || course.category || 'General'}
                        </span>
                        <h3>{course.title}</h3>
                        <p>{course.description || 'Your learning journey.'}</p>

                        <div className="student-progress-heading">
                          <span>Course progress</span>
                          <strong>{Math.round(progress)}%</strong>
                        </div>

                        <div className="student-progress-track">
                          <div
                            className="student-progress-fill"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="student-course-actions">
                          <Link
                            to={`/courses/${courseId}`}
                            className="student-course-button"
                          >
                            Continue <PlayCircle size={17} />
                          </Link>

                          <button
                            className="student-chat-button"
                            onClick={() => openChat(course)}
                          >
                            <MessageCircle size={17} />
                            Chat
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'assignments' && (
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Assignments & Tasks</h2>
                <p>Submit your work and review your grades.</p>
              </div>
            </div>

            {assignments.length === 0 ? (
              <div className="dashboard-empty">
                <ClipboardList size={42} />
                <h3>No assignments available</h3>
                <p>Your instructors haven't published assignments for your courses yet.</p>
              </div>
            ) : (
              <div className="student-assignment-list">
                {assignments.map((assignment) => {
                  const submission = getSubmission(assignment._id);
                  const status = getAssignmentStatus(assignment);
                  const graded = status === 'graded';
                  const dueDate = new Date(assignment.dueDate);

                  return (
                    <article
                      className="student-assignment-card"
                      key={assignment._id}
                    >
                      <div className="student-assignment-heading">
                        <div className="student-assignment-icon">
                          <FileText size={24} />
                        </div>

                        <div>
                          <h3>{assignment.title}</h3>
                          <p>
                            {assignment.course?.title ||
                              courses.find(
                                (item) =>
                                  getCourseId(item) === String(assignment.course)
                              )?.title ||
                              'Course assignment'}
                          </p>
                        </div>

                        <span className={`student-status ${status}`}>
                          {status}
                        </span>
                      </div>

                      <p className="student-assignment-description">
                        {assignment.description}
                      </p>

                      <div className="student-assignment-meta">
                        <span>
                          <CalendarDays size={16} />
                          Due: {formatDate(assignment.dueDate)}
                        </span>
                        <span>
                          <Award size={16} />
                          {assignment.totalMarks} marks
                        </span>
                      </div>

                      {assignment.attachmentUrl && (
                        <a
                          href={assignment.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="student-assignment-download"
                        >
                          <ExternalLink size={16} />
                          Download assignment attachment
                        </a>
                      )}

                      {graded ? (
                        <div className="student-grade-panel">
                          <CheckCircle size={20} />
                          <div>
                            <strong>
                              Graded: {submission?.submission?.marks} / {assignment.totalMarks}
                            </strong>
                            <p>
                              {submission?.submission?.feedback ||
                                'Your instructor has graded this assignment.'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="student-submit-panel">
                          <label>Your answer</label>
                          <textarea
                            rows="4"
                            placeholder="Write your assignment answer here..."
                            value={assignmentText[assignment._id] || ''}
                            onChange={(event) =>
                              setAssignmentText((previous) => ({
                                ...previous,
                                [assignment._id]: event.target.value
                              }))
                            }
                          />

                          <label className="student-file-upload">
                            <Upload size={18} />
                            {assignmentFiles[assignment._id]?.name ||
                              'Choose PDF file (optional, max 20 MB)'}

                            <input
                              type="file"
                              accept="application/pdf,.pdf"
                              onChange={(event) =>
                                setAssignmentFiles((previous) => ({
                                  ...previous,
                                  [assignment._id]: event.target.files?.[0] || null
                                }))
                              }
                            />
                          </label>

                          <button
                            className="dashboard-primary-button"
                            disabled={submitting === assignment._id}
                            onClick={() => submitAssignment(assignment)}
                          >
                            <Upload size={17} />
                            {submitting === assignment._id
                              ? 'Submitting...'
                              : submission
                                ? 'Update Submission'
                                : 'Submit Assignment'}
                          </button>

                          {dueDate < new Date() && (
                            <small className="student-late-warning">
                              This assignment is past its due date. Your submission
                              will be marked late.
                            </small>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'chat' && (
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Live Course Chat</h2>
                <p>Communicate with instructors and fellow students.</p>
              </div>

              <span className={`student-chat-connection ${socketConnected ? 'online' : ''}`}>
                {socketConnected ? 'Connected' : 'Not connected'}
              </span>
            </div>

            <div className="student-chat-layout">
              <aside className="student-chat-courses">
                <h3>Your Courses</h3>

                {courses.length === 0 ? (
                  <p>Enroll in a course to access chat.</p>
                ) : (
                  courses.map((item) => {
                    const course = getCourse(item);
                    const courseId = getCourseId(item);

                    return (
                      <button
                        key={courseId}
                        className={
                          (selectedCourse?._id || selectedCourse?.id) === courseId
                            ? 'active'
                            : ''
                        }
                        onClick={() => openChat(course)}
                      >
                        <BookOpen size={18} />
                        {course.title}
                      </button>
                    );
                  })
                )}
              </aside>

              <div className="student-chat-window">
                <div className="student-chat-header">
                  <div>
                    <strong>
                      {selectedCourse?.title || 'Select a course'}
                    </strong>
                    <small>LearnHub course community</small>
                  </div>
                  <MessageCircle size={23} />
                </div>

                <div className="student-chat-messages">
                  {!selectedCourse ? (
                    <div className="student-chat-empty">
                      <MessageCircle size={40} />
                      <p>Select a course to open its chat.</p>
                    </div>
                  ) : chatLoading ? (
                    <p className="student-chat-empty">Loading messages...</p>
                  ) : chatMessages.length === 0 ? (
                    <div className="student-chat-empty">
                      <MessageCircle size={40} />
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    chatMessages.map((message, index) => {
                      const sender = message.sender || {};
                      const isMine =
                        String(sender._id || sender.id || sender) ===
                        String(user?._id || user?.id);

                      return (
                        <div
                          className={`student-chat-message ${isMine ? 'mine' : ''}`}
                          key={message._id || index}
                        >
                          <strong>
                            {isMine ? 'You' : sender.name || 'Course member'}
                          </strong>
                          <p>{message.message}</p>
                          <small>
                            {message.createdAt
                              ? new Date(message.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : ''}
                          </small>
                        </div>
                      );
                    })
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {chatError && (
                  <p className="student-chat-error">{chatError}</p>
                )}

                <form className="student-chat-form" onSubmit={sendChatMessage}>
                  <input
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder="Write a message..."
                    maxLength={2000}
                    disabled={!selectedCourse}
                  />

                  <button
                    type="submit"
                    disabled={!selectedCourse || !chatInput.trim()}
                  >
                    <Send size={19} />
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'cart' && (
          <section className="dashboard-section">
            <div className="dashboard-empty student-feature-placeholder">
              <ShoppingCart size={45} />
              <h2>Course Cart</h2>
              <p>
                The current backend does not have cart or checkout functionality
                yet. Your enrolled courses are available in My Courses.
              </p>
              <Link to="/courses" className="dashboard-primary-button">
                Explore Courses
              </Link>
            </div>
          </section>
        )}

        {activeTab === 'quizzes' && (
          <section className="dashboard-section">
            <div className="dashboard-empty student-feature-placeholder">
              <Award size={45} />
              <h2>Quizzes & Assessments</h2>
              <p>
                Quiz functionality has not yet been implemented in the backend.
                Your assignments are available in the Assignments section.
              </p>
              <button
                className="dashboard-primary-button"
                onClick={() => setActiveTab('assignments')}
              >
                View Assignments
              </button>
            </div>
          </section>
        )}

        <section className="dashboard-quick-links">
          <Link to="/courses">
            <BookOpen size={22} />
            <span>
              <strong>Explore Courses</strong>
              <small>Discover new learning opportunities</small>
            </span>
          </Link>

          <button onClick={() => setActiveTab('assignments')}>
            <CalendarDays size={22} />
            <span>
              <strong>My Assignments</strong>
              <small>Review and submit your learning tasks</small>
            </span>
          </button>

          <button onClick={() => setActiveTab('chat')}>
            <MessageCircle size={22} />
            <span>
              <strong>Course Chat</strong>
              <small>Connect with your learning community</small>
            </span>
          </button>
        </section>

      </div>
    </main>
  );
}
