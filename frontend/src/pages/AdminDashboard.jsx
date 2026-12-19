
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  GraduationCap,
  UserCheck,
  RefreshCw,
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState({});
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const [dashboardResponse, usersResponse, coursesResponse] =
        await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/users'),
          api.get('/admin/courses')
        ]);

      setDashboard(
        dashboardResponse.data.dashboard ||
        dashboardResponse.data.data ||
        dashboardResponse.data
      );

      const userData =
        usersResponse.data.users ||
        usersResponse.data.data?.users ||
        usersResponse.data.data ||
        [];

      const courseData =
        coursesResponse.data.courses ||
        coursesResponse.data.data?.courses ||
        coursesResponse.data.data ||
        [];

      setUsers(Array.isArray(userData) ? userData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, isActive) => {
    try {
      setUpdating(userId);

      await api.put(`/admin/users/${userId}`, {
        isActive: !isActive
      });

      setUsers((previous) =>
        previous.map((item) =>
          item._id === userId
            ? { ...item, isActive: !isActive }
            : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating('');
    }
  };

  const updateCourseStatus = async (courseId, isPublished) => {
    try {
      setUpdating(courseId);

      await api.put(`/admin/courses/${courseId}`, {
        isPublished: !isPublished
      });

      setCourses((previous) =>
        previous.map((item) =>
          item._id === courseId
            ? { ...item, isPublished: !isPublished }
            : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating('');
    }
  };

  const filteredUsers = users.filter((item) => {
    const term = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(term) ||
      item.email?.toLowerCase().includes(term) ||
      item.role?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-loading">
          Loading administration dashboard...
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
              LEARNHUB ADMINISTRATION
            </span>
            <h1>Admin Dashboard</h1>
            <p>
              Manage users, courses and platform activity.
            </p>
          </div>

          <button
            className="dashboard-primary-button"
            onClick={loadDashboard}
          >
            <RefreshCw size={17} />
            Refresh Data
          </button>
        </section>

        {error && (
          <div className="dashboard-error">
            {error}
            <button onClick={loadDashboard}>Retry</button>
          </div>
        )}

        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <Users size={23} />
            </div>
            <div>
              <span>Total Users</span>
              <strong>{dashboard.totalUsers ?? users.length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <GraduationCap size={23} />
            </div>
            <div>
              <span>Students</span>
              <strong>{dashboard.totalStudents ?? users.filter(
                (u) => u.role === 'student'
              ).length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <UserCheck size={23} />
            </div>
            <div>
              <span>Instructors</span>
              <strong>{dashboard.totalInstructors ?? users.filter(
                (u) => u.role === 'instructor'
              ).length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <BookOpen size={23} />
            </div>
            <div>
              <span>Total Courses</span>
              <strong>{dashboard.totalCourses ?? courses.length}</strong>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>User Management</h2>
              <p>Review and manage registered accounts.</p>
            </div>
          </div>

          <div className="admin-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name, email or role..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>
                      <span className="admin-role">
                        {item.role}
                      </span>
                    </td>
                    <td>
                      <span className={
                        item.isActive
                          ? 'admin-status active'
                          : 'admin-status inactive'
                      }>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="admin-action-button"
                        disabled={updating === item._id}
                        onClick={() =>
                          updateUserStatus(item._id, item.isActive)
                        }
                      >
                        {item.isActive ? (
                          <>
                            <XCircle size={16} />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle size={16} />
                            Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Course Management</h2>
              <p>Review published and unpublished courses.</p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Instructor</th>
                  <th>Enrollments</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td>{course.title}</td>
                    <td>
                      {course.instructor?.name || 'Unknown'}
                    </td>
                    <td>{course.totalEnrollments ?? 0}</td>
                    <td>
                      <span className={
                        course.isPublished
                          ? 'admin-status active'
                          : 'admin-status inactive'
                      }>
                        {course.isPublished
                          ? 'Published'
                          : 'Unpublished'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="admin-action-button"
                        disabled={updating === course._id}
                        onClick={() =>
                          updateCourseStatus(
                            course._id,
                            course.isPublished
                          )
                        }
                      >
                        {course.isPublished
                          ? 'Unpublish'
                          : 'Publish'}
                      </button>
                    </td>
                  </tr>
                ))}

                {courses.length === 0 && (
                  <tr>
                    <td colSpan="5">No courses available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-quick-links">
          <Link to="/courses">
            <BookOpen size={22} />
            <span>
              <strong>View Courses</strong>
              <small>Browse the course catalogue</small>
            </span>
          </Link>

          <Link to="/">
            <ShieldCheck size={22} />
            <span>
              <strong>Visit Website</strong>
              <small>Return to the LearnHub homepage</small>
            </span>
          </Link>
        </section>

      </div>
    </main>
  );
}
