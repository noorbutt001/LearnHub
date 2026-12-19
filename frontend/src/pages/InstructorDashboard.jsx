
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Plus,
  Users,
  Video,
  FileText,
  Trash2,
  RefreshCw,
  GraduationCap,
  BarChart3
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

import LiveClassPanel from '../components/LiveClassPanel';
import AssignmentPanel from '../components/AssignmentPanel';
import AnnouncementPanel from '../components/AnnouncementPanel';
import ChatBox from '../components/ChatBox';

export default function InstructorDashboard() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [lessons, setLessons] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    level: 'Beginner',
    language: 'English',
    price: 0
  });

  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    category: 'General',
    duration: 0,
    order: 1,
    videoType: 'upload',
    videoUrl: '',
    video: null,
    notes: []
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadCourseDetails(selectedCourse);
    }
  }, [selectedCourse]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const [courseResponse, dashboardResponse] =
        await Promise.all([
          api.get('/courses/instructor/my-courses'),
          api.get('/dashboard/instructor')
        ]);

      const courseData =
        courseResponse.data.courses ||
        courseResponse.data.data?.courses ||
        courseResponse.data.data ||
        [];

      const courseList = Array.isArray(courseData)
        ? courseData
        : [];

      setCourses(courseList);

      setDashboard(
        dashboardResponse.data.dashboard ||
        dashboardResponse.data.data ||
        dashboardResponse.data
      );

      if (courseList.length > 0) {
        setSelectedCourse((current) =>
          current || courseList[0]._id
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadCourseDetails = async (courseId) => {
    try {
      setError('');

      const response = await api.get(
        `/lessons/course/${courseId}`
      );

      const data =
        response.data.lessons ||
        response.data.data?.lessons ||
        response.data.data ||
        [];

      setLessons(Array.isArray(data) ? data : []);

      try {
        const progressResponse = await api.get(
          `/progress/instructor/course/${courseId}`
        );

        const progressData =
          progressResponse.data.students ||
          progressResponse.data.progress ||
          progressResponse.data.data ||
          [];

        setStudents(Array.isArray(progressData) ? progressData : []);
      } catch {
        setStudents([]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCourseChange = (event) => {
    const { name, value } = event.target;

    setCourseForm((previous) => ({
      ...previous,
      [name]: name === 'price' ? Number(value) : value
    }));
  };

  const createCourse = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      await api.post('/courses', courseForm);

      setCourseForm({
        title: '',
        description: '',
        category: '',
        level: 'Beginner',
        language: 'English',
        price: 0
      });

      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLessonChange = (event) => {
    const { name, value } = event.target;

    setLessonForm((previous) => ({
      ...previous,
      [name]: ['duration', 'order'].includes(name)
        ? Number(value)
        : value
    }));
  };

  const createLesson = async (event) => {
    event.preventDefault();

    if (!selectedCourse) {
      setError('Please create or select a course first.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const data = new FormData();

      data.append('course', selectedCourse);
      data.append('title', lessonForm.title);
      data.append('description', lessonForm.description);
      data.append('category', lessonForm.category);
      data.append('duration', String(lessonForm.duration));
      data.append('order', String(lessonForm.order));
      data.append('videoType', lessonForm.videoType);

      if (lessonForm.videoType === 'upload' && lessonForm.video) {
        data.append('video', lessonForm.video);
      }

      if (lessonForm.videoType !== 'upload') {
        data.append('videoUrl', lessonForm.videoUrl);
      }

      lessonForm.notes.forEach((file) => {
        data.append('notes', file);
      });

      await api.post('/lessons', data);

      setLessonForm({
        title: '',
        description: '',
        category: 'General',
        duration: 0,
        order: lessons.length + 2,
        videoType: 'upload',
        videoUrl: '',
        video: null,
        notes: []
      });

      await loadCourseDetails(selectedCourse);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson and its resources?')) {
      return;
    }

    try {
      setError('');

      await api.delete(`/lessons/${lessonId}`);
      await loadCourseDetails(selectedCourse);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const selectedCourseData = courses.find(
    (course) => String(course._id) === String(selectedCourse)
  );

  if (loading) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-loading">
          Loading instructor dashboard...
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
              LEARNHUB INSTRUCTOR PORTAL
            </span>

            <h1>Welcome, {user?.name || 'Instructor'}!</h1>

            <p>
              Manage your courses, teach students, schedule live classes
              and review assignments.
            </p>
          </div>

          <button
            className="dashboard-primary-button"
            onClick={loadDashboard}
          >
            <RefreshCw size={17} />
            Refresh Dashboard
          </button>
        </section>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <BookOpen size={23} />
            </div>
            <div>
              <span>My Courses</span>
              <strong>{dashboard.totalCourses ?? courses.length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <Users size={23} />
            </div>
            <div>
              <span>Total Enrollments</span>
              <strong>{dashboard.totalStudents ?? 0}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <GraduationCap size={23} />
            </div>
            <div>
              <span>Active Students</span>
              <strong>{dashboard.activeStudents ?? 0}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <BarChart3 size={23} />
            </div>
            <div>
              <span>Lessons</span>
              <strong>{lessons.length}</strong>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Create a Course</h2>
              <p>Start a new course for your students.</p>
            </div>
          </div>

          <form
            className="learnhub-resource-form"
            onSubmit={createCourse}
          >
            <label>Course title</label>
            <input
              name="title"
              value={courseForm.title}
              onChange={handleCourseChange}
              placeholder="Enter course title"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              rows="4"
              value={courseForm.description}
              onChange={handleCourseChange}
              placeholder="Describe what students will learn..."
              required
            />

            <label>Category</label>
            <input
              name="category"
              value={courseForm.category}
              onChange={handleCourseChange}
              placeholder="e.g. Programming, Design, Business"
              required
            />

            <label>Level</label>
            <select
              name="level"
              value={courseForm.level}
              onChange={handleCourseChange}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>All Levels</option>
            </select>

            <label>Language</label>
            <input
              name="language"
              value={courseForm.language}
              onChange={handleCourseChange}
            />

            <label>Price</label>
            <input
              type="number"
              name="price"
              min="0"
              value={courseForm.price}
              onChange={handleCourseChange}
            />

            <button
              type="submit"
              className="dashboard-primary-button"
              disabled={saving}
            >
              <Plus size={17} />
              {saving ? 'Creating...' : 'Create Course'}
            </button>
          </form>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Course Management</h2>
              <p>Select a course to manage its content.</p>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="dashboard-empty">
              <BookOpen size={38} />
              <h3>No courses created yet.</h3>
              <p>Create your first course using the form above.</p>
            </div>
          ) : (
            <div className="learnhub-course-selector">
              <label>Select course</label>

              <select
                value={selectedCourse}
                onChange={(event) =>
                  setSelectedCourse(event.target.value)
                }
              >
                {courses.map((course) => (
                  <option
                    value={course._id}
                    key={course._id}
                  >
                    {course.title}
                  </option>
                ))}
              </select>

              {selectedCourseData && (
                <div className="learnhub-selected-course">
                  <h3>{selectedCourseData.title}</h3>
                  <p>{selectedCourseData.description}</p>
                  <span>
                    {selectedCourseData.totalEnrollments || 0}
                    {' '}enrollments
                  </span>
                </div>
              )}
            </div>
          )}
        </section>

        {selectedCourse && (
          <>
            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>
                    <Video size={22} />
                    Add Course Lessons and Videos
                  </h2>
                  <p>
                    Upload video files, add YouTube videos and attach PDF notes.
                  </p>
                </div>
              </div>

              <form
                className="learnhub-resource-form"
                onSubmit={createLesson}
              >
                <label>Lesson title</label>
                <input
                  name="title"
                  value={lessonForm.title}
                  onChange={handleLessonChange}
                  required
                  placeholder="Enter lesson title"
                />

                <label>Lesson description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={lessonForm.description}
                  onChange={handleLessonChange}
                  placeholder="Describe this lesson..."
                />

                <label>Lesson category</label>
                <input
                  name="category"
                  value={lessonForm.category}
                  onChange={handleLessonChange}
                />

                <label>Video type</label>
                <select
                  name="videoType"
                  value={lessonForm.videoType}
                  onChange={handleLessonChange}
                >
                  <option value="upload">Upload video file</option>
                  <option value="youtube">YouTube video</option>
                  <option value="external">External video URL</option>
                </select>

                {lessonForm.videoType === 'upload' ? (
                  <>
                    <label>Video file</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(event) =>
                        setLessonForm((previous) => ({
                          ...previous,
                          video: event.target.files?.[0] || null
                        }))
                      }
                      required
                    />
                  </>
                ) : (
                  <>
                    <label>
                      {lessonForm.videoType === 'youtube'
                        ? 'YouTube URL'
                        : 'External video URL'}
                    </label>

                    <input
                      type="url"
                      name="videoUrl"
                      value={lessonForm.videoUrl}
                      onChange={handleLessonChange}
                      placeholder="https://..."
                      required
                    />
                  </>
                )}

                <label>Lesson PDF notes (multiple files allowed)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  onChange={(event) =>
                    setLessonForm((previous) => ({
                      ...previous,
                      notes: Array.from(event.target.files || [])
                    }))
                  }
                />

                <label>Duration (minutes)</label>
                <input
                  type="number"
                  name="duration"
                  min="0"
                  value={lessonForm.duration}
                  onChange={handleLessonChange}
                />

                <label>Lesson order</label>
                <input
                  type="number"
                  name="order"
                  min="1"
                  value={lessonForm.order}
                  onChange={handleLessonChange}
                />

                <button
                  type="submit"
                  className="dashboard-primary-button"
                  disabled={saving}
                >
                  <Plus size={17} />
                  {saving ? 'Uploading...' : 'Add Lesson'}
                </button>
              </form>

              <div className="learnhub-existing-lessons">
                <h3>Course Lessons ({lessons.length})</h3>

                {lessons.length === 0 ? (
                  <p>No lessons added to this course yet.</p>
                ) : (
                  lessons.map((lesson, index) => (
                    <div
                      className="learnhub-existing-lesson"
                      key={lesson._id}
                    >
                      <div>
                        <strong>
                          {index + 1}. {lesson.title}
                        </strong>

                        <small>
                          {lesson.videoType} · {lesson.duration || 0} minutes
                        </small>

                        {(lesson.notes || []).length > 0 && (
                          <small>
                            {lesson.notes.length} PDF note(s)
                          </small>
                        )}
                      </div>

                      <button
                        className="admin-action-button"
                        onClick={() => deleteLesson(lesson._id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="dashboard-section">
              <h2>Student Progress</h2>
              <p>
                Review the progress information available for this course.
              </p>

              {students.length === 0 ? (
                <div className="dashboard-empty">
                  <Users size={35} />
                  <p>No student progress records are available yet.</p>
                </div>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Completed Lessons</th>
                        <th>Progress</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((item, index) => {
                        const student = item.student || item.user || {};

                        return (
                          <tr key={item._id || index}>
                            <td>{student.name || item.name || 'Student'}</td>
                            <td>{student.email || item.email || '—'}</td>
                            <td>{item.completedLessons ?? 0}</td>
                            <td>
                              {Math.round(item.progress ?? 0)}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <LiveClassPanel courseId={selectedCourse} />

            <AnnouncementPanel courseId={selectedCourse} />

            <AssignmentPanel courseId={selectedCourse} />

            <section className="dashboard-section">
              <ChatBox courseId={selectedCourse} />
            </section>
          </>
        )}

      </div>
    </main>
  );
}
