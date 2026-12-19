
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Plus,
  RefreshCw,
  GraduationCap,
  Code,
  Palette,
  BarChart3,
  Megaphone,
  X
} from 'lucide-react';

import CourseCard from '../components/CourseCard';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Courses.css';

const DEMO_COURSES = [
  {
    _id: 'demo-1',
    title: 'Complete Web Development Bootcamp',
    description:
      'Learn HTML, CSS, JavaScript, React, Node.js and MongoDB by building practical projects.',
    category: 'Web Development',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  },
  {
    _id: 'demo-2',
    title: 'Python Programming for Beginners',
    description:
      'Learn Python fundamentals, variables, loops, functions, object-oriented programming and projects.',
    category: 'Programming',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  },
  {
    _id: 'demo-3',
    title: 'UI/UX Design Masterclass',
    description:
      'Explore user experience, wireframing, prototyping and modern interface design using Figma.',
    category: 'Graphic Design',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  },
  {
    _id: 'demo-4',
    title: 'Data Science with Python',
    description:
      'Discover data analysis, NumPy, Pandas, visualization and introductory machine learning.',
    category: 'Data Science',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  },
  {
    _id: 'demo-5',
    title: 'Digital Marketing Essentials',
    description:
      'Understand SEO, social media marketing, content strategy and digital campaign analytics.',
    category: 'Digital Marketing',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  },
  {
    _id: 'demo-6',
    title: 'React.js Frontend Development',
    description:
      'Build interactive websites with React components, hooks, routing and API integration.',
    category: 'Web Development',
    price: 0,
    instructor: { name: 'LearnHub Instructor' },
    isDemo: true
  }
];

const EMPTY_FORM = {
  title: '',
  description: '',
  category: '',
  price: '0'
};

const getCourseCategory = (course) => {
  if (!course?.category) return 'Uncategorized';

  if (typeof course.category === 'object') {
    return course.category.name || course.category.title || 'Uncategorized';
  }

  return course.category;
};

const extractCourses = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.courses)) return response.courses;
  if (Array.isArray(response?.data?.courses)) return response.data.courses;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.results)) return response.results;

  return [];
};

export default function Courses() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  const canAddCourse = ['instructor', 'admin'].includes(
    user?.role?.toLowerCase()
  );

  const loadCourses = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const response = await api.get('/courses');
      setCourses(extractCourses(response.data));
    } catch (err) {
      setError(getErrorMessage(err) || 'Unable to load courses.');
      setCourses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const displayCourses = useMemo(() => {
    return courses.length > 0 ? courses : DEMO_COURSES;
  }, [courses]);

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        displayCourses
          .map(getCourseCategory)
          .filter((item) => item && item !== 'Uncategorized')
      )
    ];

    return ['All', ...uniqueCategories];
  }, [displayCourses]);

  const filteredCourses = useMemo(() => {
    return displayCourses.filter((course) => {
      const courseCategory = getCourseCategory(course);

      const searchableText = [
        course.title,
        course.description,
        courseCategory,
        course.instructor?.name
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());
      const matchesCategory =
        category === 'All' || courseCategory === category;

      return matchesSearch && matchesCategory;
    });
  }, [displayCourses, search, category]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleAddCourse = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.title.trim() || !form.description.trim() || !form.category.trim()) {
      setError('Please complete all required course fields.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/courses', {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        price: Number(form.price) || 0
      });

      setForm(EMPTY_FORM);
      setShowForm(false);
      setSuccess('Your course has been added successfully.');

      await loadCourses();
    } catch (err) {
      setError(getErrorMessage(err) || 'Could not add the course.');
    } finally {
      setSubmitting(false);
    }
  };

  const showDemoCourses = courses.length === 0;

  return (
    <main className="page-shell container courses-page">
      <section className="page-intro">
        <div>
          <span className="eyebrow">LEARN SOMETHING NEW</span>
          <h1>Explore Our Courses</h1>
          <p>
            Discover practical courses, develop new skills and move closer
            to your learning goals.
          </p>
        </div>

        {canAddCourse && (
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => setShowForm((previous) => !previous)}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? 'Close Form' : 'Add Course'}
          </button>
        )}
      </section>

      {success && (
        <div className="courses-success">
          {success}
        </div>
      )}

      {error && (
        <div className="courses-error">
          {error}
        </div>
      )}

      {showForm && canAddCourse && (
        <section className="form-panel">
          <div className="form-panel-heading">
            <div>
              <span className="eyebrow">INSTRUCTOR AREA</span>
              <h2>Create a New Course</h2>
            </div>
            <button
              type="button"
              className="courses-close"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form className="course-form" onSubmit={handleAddCourse}>
            <div className="form-grid">
              <div className="form-group full-field">
                <label htmlFor="course-title">Course Title *</label>
                <input
                  id="course-title"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="e.g. Complete React Development"
                  required
                />
              </div>

              <div className="form-group full-field">
                <label htmlFor="course-description">Description *</label>
                <textarea
                  id="course-description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Describe what students will learn..."
                  rows="4"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="course-category">Category *</label>
                <input
                  id="course-category"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  placeholder="e.g. Programming"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="course-price">Price</label>
                <input
                  id="course-price"
                  name="price"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={handleFormChange}
                  placeholder="0"
                />
              </div>
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Adding Course...' : 'Publish Course'}
            </button>
          </form>
        </section>
      )}

      <section className="course-toolbar">
        <div className="search-box">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search courses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="courses-refresh"
          onClick={() => loadCourses(true)}
          disabled={refreshing}
        >
          <RefreshCw size={16} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </section>

      <section className="filter-chips" aria-label="Course categories">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${category === item ? 'active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </section>

      {showDemoCourses && !loading && (
        <div className="demo-courses-notice">
          <strong>Explore Demo Courses</strong>
          <p>
            These sample courses are displayed for demonstration because
            no database courses are currently available. They are not
            published courses and cannot be enrolled in.
          </p>
        </div>
      )}

      <section className="courses-results">
        <div className="courses-results-heading">
          <div>
            <h2>Available Courses</h2>
            <p>
              {filteredCourses.length} course
              {filteredCourses.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="courses-loading">
            <RefreshCw size={22} />
            <span>Loading courses...</span>
          </div>
        ) : error && courses.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={38} />
            <h3>Unable to load courses</h3>
            <p>Check your connection and try again.</p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => loadCourses()}
            >
              Try Again
            </button>
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="course-grid">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={38} />
            <h3>No matching courses</h3>
            <p>Try another search term or choose a different category.</p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
