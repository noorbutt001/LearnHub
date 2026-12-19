
import React, { useEffect, useState } from 'react';
import {
  Video,
  CalendarDays,
  Clock,
  Plus,
  ExternalLink,
  Trash2
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LiveClassPanel({ courseId }) {
  const { user } = useAuth();

  const isInstructor =
    user?.role === 'instructor' || user?.role === 'admin';

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    meetingUrl: '',
    platform: 'Google Meet',
    scheduledAt: '',
    duration: 60
  });

  useEffect(() => {
    if (courseId) loadClasses();
  }, [courseId]);

  const loadClasses = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/live-classes/course/${courseId}`
      );

      const data =
        response.data.liveClasses ||
        response.data.data?.liveClasses ||
        response.data.data ||
        [];

      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === 'duration' ? Number(value) : value
    }));
  };

  const createClass = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      await api.post('/live-classes', {
        ...form,
        course: courseId
      });

      setForm({
        title: '',
        description: '',
        meetingUrl: '',
        platform: 'Google Meet',
        scheduledAt: '',
        duration: 60
      });

      await loadClasses();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const joinClass = async (liveClass) => {
    try {
      setError('');

      const response = await api.post(
        `/live-classes/${liveClass._id}/join`
      );

      const meetingUrl =
        response.data.meetingUrl ||
        response.data.liveClass?.meetingUrl ||
        liveClass.meetingUrl;

      if (meetingUrl) {
        window.open(
          meetingUrl,
          '_blank',
          'noopener,noreferrer'
        );
      } else {
        setError('The meeting link is not available.');
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const cancelClass = async (classId) => {
    if (!window.confirm('Are you sure you want to cancel this class?')) {
      return;
    }

    try {
      setError('');

      await api.delete(`/live-classes/${classId}`);
      await loadClasses();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!courseId) return null;

  return (
    <section className="learnhub-panel">
      <div className="learnhub-panel-heading">
        <div>
          <h2>
            <Video size={22} />
            Live Classes
          </h2>
          <p>Attend scheduled online classes and sessions.</p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">{error}</div>
      )}

      {isInstructor && (
        <form
          className="learnhub-resource-form"
          onSubmit={createClass}
        >
          <h3>
            <Plus size={18} />
            Schedule a Live Class
          </h3>

          <label>Class title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter class title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What will students learn?"
            rows="3"
          />

          <label>Meeting URL</label>
          <input
            type="url"
            name="meetingUrl"
            value={form.meetingUrl}
            onChange={handleChange}
            placeholder="https://meet.google.com/..."
            required
          />

          <label>Platform</label>
          <select
            name="platform"
            value={form.platform}
            onChange={handleChange}
          >
            <option>Google Meet</option>
            <option>Zoom</option>
            <option>Microsoft Teams</option>
            <option>YouTube Live</option>
            <option>Other</option>
          </select>

          <label>Date and time</label>
          <input
            type="datetime-local"
            name="scheduledAt"
            value={form.scheduledAt}
            onChange={handleChange}
            required
          />

          <label>Duration (minutes)</label>
          <input
            type="number"
            name="duration"
            min="1"
            max="600"
            value={form.duration}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="dashboard-primary-button"
            disabled={saving}
          >
            <Plus size={17} />
            {saving ? 'Scheduling...' : 'Schedule Class'}
          </button>
        </form>
      )}

      <div className="learnhub-live-classes">
        {loading ? (
          <p>Loading live classes...</p>
        ) : classes.length === 0 ? (
          <div className="dashboard-empty">
            <Video size={35} />
            <p>No live classes have been scheduled yet.</p>
          </div>
        ) : (
          classes.map((liveClass) => (
            <article
              className="learnhub-live-class-card"
              key={liveClass._id}
            >
              <div className="learnhub-live-class-icon">
                <Video size={24} />
              </div>

              <div className="learnhub-live-class-details">
                <h3>{liveClass.title}</h3>

                <p>
                  {liveClass.description || 'Online class session'}
                </p>

                <div className="learnhub-live-class-meta">
                  <span>
                    <CalendarDays size={15} />
                    {new Date(
                      liveClass.scheduledAt
                    ).toLocaleString()}
                  </span>

                  <span>
                    <Clock size={15} />
                    {liveClass.duration} minutes
                  </span>

                  <span>{liveClass.platform}</span>
                </div>

                <span className={`admin-status ${
                  liveClass.status === 'cancelled'
                    ? 'inactive'
                    : liveClass.status === 'live'
                    ? 'active'
                    : ''
                }`}>
                  {liveClass.status || 'scheduled'}
                </span>
              </div>

              <div className="learnhub-live-class-actions">
                {liveClass.status !== 'cancelled' &&
                 liveClass.status !== 'completed' && (
                  <button
                    className="dashboard-primary-button"
                    onClick={() => joinClass(liveClass)}
                  >
                    Join Class
                    <ExternalLink size={16} />
                  </button>
                )}

                {isInstructor &&
                 liveClass.status !== 'cancelled' && (
                  <button
                    className="admin-action-button"
                    onClick={() => cancelClass(liveClass._id)}
                  >
                    <Trash2 size={16} />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
