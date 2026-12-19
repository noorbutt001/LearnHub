
import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Upload,
  Plus,
  FileText,
  CheckCircle,
  Clock,
  Trash2
} from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AssignmentPanel({ courseId }) {
  const { user } = useAuth();

  const isInstructor =
    user?.role === 'instructor' || user?.role === 'admin';

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [files, setFiles] = useState({});
  const [answers, setAnswers] = useState({});
  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    totalMarks: 100
  });

  useEffect(() => {
    if (courseId) loadAssignments();
  }, [courseId]);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/assignments/course/${courseId}`
      );

      const data =
        response.data.assignments ||
        response.data.data?.assignments ||
        response.data.data ||
        [];

      setAssignments(Array.isArray(data) ? data : []);

      if (isInstructor && Array.isArray(data)) {
        await Promise.all(
          data.map(async (assignment) => {
            try {
              const result = await api.get(
                `/assignments/${assignment._id}/submissions`
              );

              const submissionData =
                result.data.submissions ||
                result.data.data?.submissions ||
                result.data.data ||
                [];

              setSubmissions((previous) => ({
                ...previous,
                [assignment._id]: Array.isArray(submissionData)
                  ? submissionData
                  : []
              }));
            } catch {
              setSubmissions((previous) => ({
                ...previous,
                [assignment._id]: []
              }));
            }
          })
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === 'totalMarks' ? Number(value) : value
    }));
  };

  const createAssignment = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const data = new FormData();

      data.append('course', courseId);
      data.append('title', form.title);
      data.append('description', form.description);
      data.append('dueDate', form.dueDate);
      data.append('totalMarks', String(form.totalMarks));

      if (form.attachment) {
        data.append('attachment', form.attachment);
      }

      await api.post('/assignments', data);

      setForm({
        title: '',
        description: '',
        dueDate: '',
        totalMarks: 100
      });

      await loadAssignments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const submitAssignment = async (assignmentId) => {
    try {
      setSaving(true);
      setError('');

      const data = new FormData();

      data.append('text', answers[assignmentId] || '');

      if (files[assignmentId]) {
        data.append('file', files[assignmentId]);
      }

      await api.post(
        `/assignments/${assignmentId}/submit`,
        data
      );

      setAnswers((previous) => ({
        ...previous,
        [assignmentId]: ''
      }));

      setFiles((previous) => ({
        ...previous,
        [assignmentId]: null
      }));

      await loadAssignments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const gradeSubmission = async (
    assignmentId,
    submissionId
  ) => {
    const grade = grades[submissionId];

    if (!grade || grade.marks === '') {
      setError('Enter the marks before submitting the grade.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await api.put(
        `/assignments/${assignmentId}/grade/${submissionId}`,
        {
          marks: Number(grade.marks),
          feedback: grade.feedback || ''
        }
      );

      await loadAssignments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteAssignment = async (assignmentId) => {
    if (!window.confirm('Delete this assignment?')) return;

    try {
      setError('');

      await api.delete(`/assignments/${assignmentId}`);
      await loadAssignments();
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
            <ClipboardList size={22} />
            Assignments
          </h2>
          <p>
            {isInstructor
              ? 'Create assignments and review student submissions.'
              : 'Complete and submit your course assignments.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">{error}</div>
      )}

      {isInstructor && (
        <form
          className="learnhub-resource-form"
          onSubmit={createAssignment}
        >
          <h3>
            <Plus size={18} />
            Create Assignment
          </h3>

          <label>Assignment title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleFormChange}
            placeholder="Enter assignment title"
            required
          />

          <label>Instructions</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleFormChange}
            rows="4"
            placeholder="Explain the assignment requirements..."
            required
          />

          <label>Submission deadline</label>
          <input
            type="datetime-local"
            name="dueDate"
            value={form.dueDate}
            onChange={handleFormChange}
            required
          />

          <label>Total marks</label>
          <input
            type="number"
            name="totalMarks"
            min="1"
            max="10000"
            value={form.totalMarks}
            onChange={handleFormChange}
            required
          />

          <label>Attachment (PDF, optional)</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                attachment: event.target.files?.[0] || null
              }))
            }
          />

          <button
            type="submit"
            className="dashboard-primary-button"
            disabled={saving}
          >
            <Plus size={17} />
            {saving ? 'Creating...' : 'Create Assignment'}
          </button>
        </form>
      )}

      <div className="learnhub-assignment-list">
        {loading ? (
          <p>Loading assignments...</p>
        ) : assignments.length === 0 ? (
          <div className="dashboard-empty">
            <ClipboardList size={36} />
            <p>No assignments have been created yet.</p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <article
              className="learnhub-assignment-card"
              key={assignment._id}
            >
              <div className="learnhub-assignment-heading">
                <div>
                  <h3>{assignment.title}</h3>
                  <p>{assignment.description}</p>
                </div>

                {isInstructor && (
                  <button
                    className="admin-action-button"
                    onClick={() =>
                      deleteAssignment(assignment._id)
                    }
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              </div>

              <div className="learnhub-assignment-meta">
                <span>
                  <Clock size={15} />
                  Due: {new Date(
                    assignment.dueDate
                  ).toLocaleString()}
                </span>

                <span>
                  <CheckCircle size={15} />
                  Total marks: {assignment.totalMarks}
                </span>
              </div>

              {assignment.attachmentUrl && (
                <a
                  href={assignment.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="learnhub-assignment-attachment"
                >
                  <FileText size={16} />
                  Download assignment attachment
                </a>
              )}

              {!isInstructor && (
                <div className="learnhub-submission-form">
                  <label>Your answer</label>

                  <textarea
                    rows="4"
                    value={answers[assignment._id] || ''}
                    onChange={(event) =>
                      setAnswers((previous) => ({
                        ...previous,
                        [assignment._id]: event.target.value
                      }))
                    }
                    placeholder="Write your answer..."
                  />

                  <label>Upload your work (PDF)</label>

                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(event) =>
                      setFiles((previous) => ({
                        ...previous,
                        [assignment._id]:
                          event.target.files?.[0] || null
                      }))
                    }
                  />

                  <button
                    className="dashboard-primary-button"
                    disabled={
                      saving ||
                      (
                        !answers[assignment._id]?.trim() &&
                        !files[assignment._id]
                      )
                    }
                    onClick={() =>
                      submitAssignment(assignment._id)
                    }
                  >
                    <Upload size={17} />
                    Submit Assignment
                  </button>
                </div>
              )}

              {isInstructor && (
                <div className="learnhub-submissions">
                  <h4>Student Submissions</h4>

                  {(submissions[assignment._id] || []).length === 0 ? (
                    <p>No submissions yet.</p>
                  ) : (
                    (submissions[assignment._id] || []).map(
                      (submission) => {
                        const student = submission.student;

                        return (
                          <div
                            className="learnhub-submission-card"
                            key={submission._id}
                          >
                            <strong>
                              {student?.name || 'Student'}
                            </strong>

                            <small>
                              {student?.email || ''}
                            </small>

                            <p>
                              {submission.text || 'No written answer.'}
                            </p>

                            {submission.fileUrl && (
                              <a
                                href={submission.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <FileText size={15} />
                                View submitted PDF
                              </a>
                            )}

                            {submission.status === 'graded' ? (
                              <p>
                                Grade: {submission.marks}/
                                {assignment.totalMarks}
                                <br />
                                Feedback: {submission.feedback || 'No feedback'}
                              </p>
                            ) : (
                              <div className="learnhub-grade-form">
                                <input
                                  type="number"
                                  min="0"
                                  max={assignment.totalMarks}
                                  placeholder="Marks"
                                  value={
                                    grades[submission._id]?.marks ?? ''
                                  }
                                  onChange={(event) =>
                                    setGrades((previous) => ({
                                      ...previous,
                                      [submission._id]: {
                                        ...previous[submission._id],
                                        marks: event.target.value
                                      }
                                    }))
                                  }
                                />

                                <input
                                  type="text"
                                  placeholder="Feedback"
                                  value={
                                    grades[submission._id]?.feedback || ''
                                  }
                                  onChange={(event) =>
                                    setGrades((previous) => ({
                                      ...previous,
                                      [submission._id]: {
                                        ...previous[submission._id],
                                        feedback: event.target.value
                                      }
                                    }))
                                  }
                                />

                                <button
                                  className="admin-action-button"
                                  disabled={saving}
                                  onClick={() =>
                                    gradeSubmission(
                                      assignment._id,
                                      submission._id
                                    )
                                  }
                                >
                                  Grade Submission
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      }
                    )
                  )}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
