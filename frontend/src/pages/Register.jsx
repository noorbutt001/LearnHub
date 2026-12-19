
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import Notice from '../components/Notice';
import './Register.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (form.password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const data = await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase()
      });

      const role = data.user.role;

      if (role === 'instructor') {
        navigate('/instructor/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-background-shape shape-one"></div>
      <div className="register-background-shape shape-two"></div>

      <section className="register-layout">

        <div className="register-showcase">
          <Link to="/" className="register-brand">
            <span className="register-brand-icon">
              <BookOpen size={25} />
            </span>
            <span>LearnHub</span>
          </Link>

          <div className="register-showcase-content">
            <span className="register-tag">
              <Sparkles size={15} />
              YOUR LEARNING JOURNEY STARTS HERE
            </span>

            <h1>
              Learn something
              <span> amazing today.</span>
            </h1>

            <p>
              Build your future with practical courses, expert instructors,
              and a community that helps you grow.
            </p>

            <div className="register-benefits">
              <div>
                <CheckCircle2 size={19} />
                <span>Learn at your own pace</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Explore practical courses</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Develop career-ready skills</span>
              </div>
            </div>
          </div>

          <div className="register-showcase-footer">
            <GraduationCap size={20} />
            <span>Knowledge opens new opportunities.</span>
          </div>
        </div>

        <div className="register-form-section">
          <div className="register-form-card">

            <div className="register-mobile-brand">
              <BookOpen size={23} />
              LearnHub
            </div>

            <div className="register-heading">
              <span className="register-eyebrow">GET STARTED FOR FREE</span>
              <h2>Create your account</h2>
              <p>Join LearnHub and start building your future.</p>
            </div>

            <Notice>{error}</Notice>

            <form onSubmit={submit} className="register-form">

              <div className="register-field">
                <label htmlFor="register-name">Full name</label>
                <div className="register-input-wrap">
                  <UserRound size={19} />
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength="2"
                    maxLength="80"
                    value={form.name}
                    onChange={(e) => updateForm('name', e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-email">Email address</label>
                <div className="register-input-wrap">
                  <Mail size={19} />
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => updateForm('email', e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Password</label>
                <div className="register-input-wrap">
                  <LockKeyhole size={19} />
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength="8"
                    value={form.password}
                    onChange={(e) => updateForm('password', e.target.value)}
                    placeholder="Create a strong password"
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                <span className="register-hint">
                  Use at least 8 characters.
                </span>
              </div>

              <div className="register-field">
                <label htmlFor="register-role">I want to join as</label>
                <div className="register-input-wrap register-select-wrap">
                  <GraduationCap size={20} />
                  <select
                    id="register-role"
                    value={form.role}
                    onChange={(e) => updateForm('role', e.target.value)}
                  >
                    <option value="student">Student — Learn new skills</option>
                    <option value="instructor">Instructor — Teach courses</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="register-spinner"></span>
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create my account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <div className="register-divider">
              <span>ALREADY A MEMBER?</span>
            </div>

            <p className="register-login-link">
              Already have an account?
              <Link to="/login"> Log in here</Link>
            </p>

            <p className="register-terms">
              By creating an account, you agree to use LearnHub responsibly.
            </p>

          </div>
        </div>

      </section>
    </main>
  );
}

