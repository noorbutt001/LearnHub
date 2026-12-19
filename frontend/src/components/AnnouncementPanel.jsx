
import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  Pin,
  Paperclip,
  Trash2
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AnnouncementPanel({ courseId }) {
  const { user } = useAuth();

  const isInstructor =
    user?.role === 'instructor' || user?.role === 'admin';

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    message: '',
    isPinned: false
  });

  useEffect(() => {
    if (courseId) loadAnnouncements();
  }, [courseId]);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/announcements/course/${courseId}`
      );

      const data =
        response.data.announcements ||
        response.data.data?.announcements ||
        response.data.data ||
        [];

      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const createAnnouncement = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      await api.post('/announcements', {
        course: courseId,
        title: form.title,
        message: form.message,
        isPinned: form.isPinned
      });

      setForm({
        title: '',
        message: '',
        isPinned: false
      });

      await loadAnnouncements();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;

    try {
      setError('');

      await api.delete(`/announcements/${id}`);
      await loadAnnouncements();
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
            <Megaphone size={22} />
            Course Announcements
          </h2>
          <p>
            Important updates and information for course members.
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">{error}</div>
      )}

      {isInstructor && (
        <form
          className="learnhub-resource-form"
          onSubmit={createAnnouncement}
        >
          <h3>
            <Plus size={18} />
            Publish Announcement
          </h3>

          <label>Announcement title</label>
          <input
            type="text"
            value={form.title}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                title: event.target.value
              }))
            }
            placeholder="Enter announcement title"
            required
          />

          <label>Announcement message</label>
          <textarea
            rows="4"
            value={form.message}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                message: event.target.value
              }))
            }
            placeholder="Write an announcement for your students..."
            required
          />

          <label className="learnhub-checkbox-label">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  isPinned: event.target.checked
                }))
              }
            />
            Pin this announcement
          </label>

          <button
            type="submit"
            className="dashboard-primary-button"
            disabled={saving}
          >
            <Megaphone size={17} />
            {saving ? 'Publishing...' : 'Publish Announcement'}
          </button>
        </form>
      )}

      <div className="learnhub-announcement-list">
        {loading ? (
          <p>Loading announcements...</p>
        ) : announcements.length === 0 ? (
          <div className="dashboard-empty">
            <Megaphone size={36} />
            <p>No announcements have been published yet.</p>
          </div>
        ) : (
          announcements.map((announcement) => (
            <article
              className="learnhub-announcement-card"
              key={announcement._id}
            >
              <div className="learnhub-announcement-heading">
                <div>
                  <h3>
                    {announcement.isPinned && (
                      <Pin size={16} />
                    )}
                    {announcement.title}
                  </h3>

                  <small>
                    By {announcement.instructor?.name || 'Instructor'}
                    {' · '}
                    {announcement.createdAt
                      ? new Date(
                          announcement.createdAt
                        ).toLocaleString()
                      : ''}
                  </small>
                </div>

                {isInstructor && (
                  <button
                    className="admin-action-button"
                    onClick={() =>
                      deleteAnnouncement(announcement._id)
                    }
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              </div>

              <p className="learnhub-announcement-message">
                {announcement.message}
              </p>

              {(announcement.attachments || []).map(
                (attachment, index) => (
                  <a
                    key={attachment._id || index}
                    href={attachment.fileUrl || attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="learnhub-assignment-attachment"
                  >
                    <Paperclip size={15} />
                    {attachment.title || 'Download attachment'}
                  </a>
                )
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
