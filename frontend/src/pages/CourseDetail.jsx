
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen,
  PlayCircle,
  FileText,
  Download,
  User,
  Clock,
  CheckCircle
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

import ChatBox from '../components/ChatBox';
import LiveClassPanel from '../components/LiveClassPanel';
import AssignmentPanel from '../components/AssignmentPanel';
import AnnouncementPanel from '../components/AnnouncementPanel';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);

  const isInstructor =
    user?.role === 'instructor' || user?.role === 'admin';

  useEffect(() => {
    loadCourse();
  }, [id]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError('');

      const [courseResponse, lessonResponse] =
        await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/lessons/course/${id}`)
        ]);

      const courseData =
        courseResponse.data.course ||
        courseResponse.data.data?.course ||
        courseResponse.data.data;

      const lessonData =
        lessonResponse.data.lessons ||
        lessonResponse.data.data?.lessons ||
        lessonResponse.data.data ||
        [];

      setCourse(courseData);
      setLessons(
        Array.isArray(lessonData)
          ? lessonData.sort((a, b) => (a.order || 0) - (b.order || 0))
          : []
      );

      if (
        courseData?.enrollment ||
        courseData?.isEnrolled
      ) {
        setCompletedLessons(
          courseData.completedLessons || []
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const enrollCourse = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    try {
      setEnrolling(true);
      setError('');

      await api.post(`/courses/${id}/enroll`);

      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEnrolling(false);
    }
  };

  const markComplete = async (lessonId) => {
    try {
      await api.post('/progress/complete', {
        courseId: id,
        lessonId
      });

      setCompletedLessons((previous) =>
        previous.includes(lessonId)
          ? previous
          : [...previous, lessonId]
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const isEnrolled = () => {
    if (isInstructor) return true;

    if (course?.isEnrolled || course?.enrollment) {
      return true;
    }

    const enrolledCourses = user?.enrolledCourses || [];

    return enrolledCourses.some((item) => {
      const courseId =
        typeof item === 'object' ? item._id : item;

      return String(courseId) === String(id);
    });
  };

  if (loading) {
    return (
      <main className="course-detail-page">
        <div className="dashboard-loading">
          Loading course...
        </div>
      </main>
    );
  }

  if (error && !course) {
    return (
      <main className="course-detail-page">
        <div className="dashboard-error">{error}</div>
        <Link to="/courses">Back to Courses</Link>
      </main>
    );
  }

  if (!course) return null;

  const enrolled = isEnrolled();

  return (
    <main className="course-detail-page">
      <div className="course-detail-container">

        <section className="course-detail-hero">
          <div className="course-detail-hero-content">
            <span className="dashboard-eyebrow">
              {course.category?.name ||
               course.category ||
               'LEARNHUB COURSE'}
            </span>

            <h1>{course.title}</h1>

            <p>{course.description}</p>

            <div className="course-detail-meta">
              <span>
                <User size={17} />
                {course.instructor?.name || 'LearnHub Instructor'}
              </span>

              <span>
                <BookOpen size={17} />
                {lessons.length} Lessons
              </span>

              <span>
                <Clock size={17} />
                {course.level || 'All Levels'}
              </span>
            </div>

            {!enrolled && user?.role === 'student' && (
              <button
                className="dashboard-primary-button"
                onClick={enrollCourse}
                disabled={enrolling}
              >
                {enrolling ? 'Enrolling...' : 'Enroll in Course'}
              </button>
            )}

            {!user && (
              <Link
                to="/login"
                className="dashboard-primary-button"
              >
                Login to Enroll
              </Link>
            )}
          </div>

          <div className="course-detail-hero-image">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt={course.title} />
            ) : (
              <BookOpen size={65} />
            )}
          </div>
        </section>

        {error && (
          <div className="dashboard-error">{error}</div>
        )}

        {enrolled && (
          <>
            <section className="course-detail-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Course Lessons</h2>
                  <p>
                    Select a lesson to view its learning material.
                  </p>
                </div>
              </div>

              {lessons.length === 0 ? (
                <div className="dashboard-empty">
                  <BookOpen size={35} />
                  <p>No lessons have been added yet.</p>
                </div>
              ) : (
                <div className="course-lesson-layout">
                  <div className="course-lesson-list">
                    {lessons.map((lesson, index) => {
                      const completed =
                        completedLessons.includes(lesson._id);

                      return (
                        <button
                          key={lesson._id}
                          className={`course-lesson-item ${
                            activeLesson?._id === lesson._id
                              ? 'selected'
                              : ''
                          }`}
                          onClick={() => setActiveLesson(lesson)}
                        >
                          <span className="course-lesson-number">
                            {completed
                              ? <CheckCircle size={19} />
                              : index + 1}
                          </span>

                          <span className="course-lesson-info">
                            <strong>{lesson.title}</strong>
                            <small>
                              {lesson.duration || 0} minutes
                            </small>
                          </span>

                          <PlayCircle size={19} />
                        </button>
                      );
                    })}
                  </div>

                  <div className="course-lesson-viewer">
                    {activeLesson ? (
                      <>
                        <h3>{activeLesson.title}</h3>

                        <p>{activeLesson.description}</p>

                        {activeLesson.videoType === 'youtube' ? (
                          <iframe
                            className="course-video-frame"
                            src={activeLesson.videoUrl}
                            title={activeLesson.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : activeLesson.videoUrl ? (
                          <video
                            className="course-video-frame"
                            src={activeLesson.videoUrl}
                            controls
                            controlsList="nodownload"
                          />
                        ) : (
                          <div className="dashboard-empty">
                            No video has been added to this lesson.
                          </div>
                        )}

                        {(activeLesson.notes || []).length > 0 && (
                          <div className="course-lesson-notes">
                            <h4>
                              <FileText size={18} />
                              Lesson Notes
                            </h4>

                            {activeLesson.notes.map((note, index) => (
                              <a
                                key={note._id || index}
                                href={note.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Download size={16} />
                                {note.title || `Notes ${index + 1}`}
                              </a>
                            ))}
                          </div>
                        )}

                        {!isInstructor && (
                          <button
                            className="dashboard-primary-button"
                            onClick={() =>
                              markComplete(activeLesson._id)
                            }
                            disabled={completedLessons.includes(
                              activeLesson._id
                            )}
                          >
                            <CheckCircle size={17} />
                            {completedLessons.includes(activeLesson._id)
                              ? 'Lesson Completed'
                              : 'Mark as Completed'}
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="dashboard-empty">
                        <PlayCircle size={42} />
                        <h3>Select a lesson</h3>
                        <p>
                          Choose a lesson from the list to start learning.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            <AnnouncementPanel courseId={id} />

            <LiveClassPanel courseId={id} />

            <AssignmentPanel courseId={id} />

            <section className="course-detail-section">
              <ChatBox courseId={id} />
            </section>
          </>
        )}

      </div>
    </main>
  );
}
