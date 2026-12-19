
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  Sparkles,
  Code,
  Palette,
  BarChart3,
  Megaphone,
  Laptop,
  Database
} from 'lucide-react';

import api from '../services/api';
import './Home.css';

const DEMO_COURSES = [
  { _id: 'demo-1', title: 'Web Development Bootcamp', category: 'Web Development' },
  { _id: 'demo-2', title: 'Python Programming', category: 'Programming' },
  { _id: 'demo-3', title: 'UI/UX Design', category: 'Graphic Design' },
  { _id: 'demo-4', title: 'Data Science with Python', category: 'Data Science' },
  { _id: 'demo-5', title: 'Digital Marketing', category: 'Digital Marketing' },
  { _id: 'demo-6', title: 'React.js Development', category: 'Web Development' }
];

const getCourses = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.courses)) return data.courses;
  if (Array.isArray(data?.data?.courses)) return data.data.courses;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getCourseIcon = (category = '') => {
  const value = String(
    typeof category === 'object' ? category?.name : category
  ).toLowerCase();

  if (value.includes('programming') || value.includes('python')) return Code;
  if (value.includes('design')) return Palette;
  if (value.includes('data')) return BarChart3;
  if (value.includes('marketing')) return Megaphone;
  if (value.includes('web') || value.includes('react')) return Laptop;
  if (value.includes('database')) return Database;

  return BookOpen;
};

export default function Home() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    let mounted = true;

    api.get('/courses')
      .then(({ data }) => {
        if (mounted) {
          const availableCourses = getCourses(data);
          setCourses(
            availableCourses.length > 0
              ? availableCourses.slice(0, 6)
              : DEMO_COURSES
          );
        }
      })
      .catch(() => {
        if (mounted) setCourses(DEMO_COURSES);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const displayCourses = courses.length ? courses : DEMO_COURSES;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <Sparkles size={15} />
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              Make learning
              <br />
              <span>your superpower.</span>
            </h1>

            <p>
              Build real-world skills with practical courses, expert
              instructors, and a learning experience designed around
              your goals.
            </p>

            <div className="hero-actions">
              <Link to="/courses" className="button button-primary button-large">
                Explore courses <ArrowRight size={18} />
              </Link>

              <Link to="/register" className="button button-light button-large">
                Join LearnHub
              </Link>
            </div>

            <div className="hero-proof">
              <div className="avatar-stack">
                <i>L</i>
                <i>A</i>
                <i>M</i>
              </div>
              <span>Learn something useful today.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="learning-window">
              <div className="window-top">
                <span></span>
                <span></span>
                <span></span>
                <b>YOUR LEARNING SPACE</b>
              </div>

              <div className="window-content">
                <div className="window-label">THIS WEEK</div>
                <h3>Keep growing.</h3>

                <div className="progress-line">
                  <span></span>
                </div>

                <small>Small steps. Big progress.</small>

                <div className="visual-course">
                  <div className="visual-course-icon">
                    <BookOpen />
                  </div>
                  <div>
                    <b>Web Development</b>
                    <small>Learn by building</small>
                  </div>
                  <span className="visual-check">✓</span>
                </div>

                <div className="visual-course">
                  <div className="visual-course-icon alt">
                    <GraduationCap />
                  </div>
                  <div>
                    <b>New skills await</b>
                    <small>Explore your interests</small>
                  </div>
                  <span className="visual-check">↗</span>
                </div>
              </div>
            </div>

            <div className="floating-badge">
              <Award size={20} />
              <span>
                <b>Learn at your pace</b>
                <small>Grow every day</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-grid">
          <div>
            <b>Learn</b>
            <span>at your own pace</span>
          </div>
          <div>
            <b>Practice</b>
            <span>real-world skills</span>
          </div>
          <div>
            <b>Grow</b>
            <span>with every lesson</span>
          </div>
        </div>
      </section>

      <section className="section container home-courses-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">START EXPLORING</span>
            <h2>Explore Our Courses</h2>
            <p>Choose a skill and start your learning journey.</p>
          </div>

          <Link className="text-link" to="/courses">
            View all courses <ArrowRight size={16} />
          </Link>
        </div>

        <div className="home-course-icons">
          {displayCourses.map((course, index) => {
            const Icon = getCourseIcon(course.category);
            const isDemo = String(course._id).startsWith('demo-');

            return (
              <Link
                key={course._id || index}
                to={isDemo ? '/courses' : `/courses/${course._id}`}
                className={`home-course-icon-card icon-color-${index % 6}`}
              >
                <div className="home-course-icon">
                  <Icon size={29} strokeWidth={1.8} />
                </div>

                <h3>{course.title}</h3>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
