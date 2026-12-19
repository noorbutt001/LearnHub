
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import Notice from '../components/Notice';

import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(form);
      const role = data?.user?.role?.toLowerCase();

      if (role === 'instructor') {
        navigate('/instructor/dashboard');
      } else if (role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(getErrorMessage(err) || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>

      <section className="login-container">

        {/* Left branding panel */}

        <div className="login-showcase">
          <Link to="/" className="login-logo">
            <span className="login-logo-icon">
              <BookOpen size={24} />
            </span>
            <span>LearnHub</span>
          </Link>

          <div className="login-showcase-content">
            <span className="login-welcome-tag">
              <Sparkles size={15} />
              YOUR LEARNING JOURNEY CONTINUES
            </span>

            <h1>
              Knowledge is the key.
              <br />
              <span>Unlock your potential.</span>
            </h1>

            <p>
              Sign in to access your courses, connect with instructors,
              track your progress and keep building skills that matter.
            </p>

            <div className="login-feature-list">
              <div className="login-feature">
                <span><GraduationCap size={21} /></span>
                <div>
                  <strong>Learn without limits</strong>
                  <small>Explore courses and develop new skills.</small>
                </div>
              </div>

              <div className="login-feature">
                <span><BookOpen size={21} /></span>
                <div>
                  <strong>Your learning space</strong>
                  <small>Access your learning materials in one place.</small>
                </div>
              </div>

              <div className="login-feature">
                <span><ShieldCheck size={21} /></span>
                <div>
                  <strong>Your progress matters</strong>
                  <small>Continue working towards your goals.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="login-showcase-footer">
            <span>Learn. Practice. Grow.</span>
            <span>© LearnHub</span>
          </div>

          <div className="login-decoration decoration-one"></div>
          <div className="login-decoration decoration-two"></div>
        </div>

        {/* Right login form */}

        <div className="login-form-panel">
          <div className="login-form-content">

            <div className="login-mobile-logo">
              <span className="login-logo-icon">
                <BookOpen size={22} />
              </span>
              <strong>LearnHub</strong>
            </div>

            <div className="login-heading">
              <span className="login-heading-label">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>
                Enter your details below to continue learning.
              </p>
            </div>

            <div className="login-notice">
              <Notice>{error}</Notice>
            </div>

            <form className="login-form" onSubmit={submit}>

              <div className="login-field">
                <label htmlFor="login-email">Email address</label>

                <div className="login-input-wrap">
                  <Mail size={19} />

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>

                <div className="login-input-wrap">
                  <LockKeyhole size={19} />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <div className="login-divider">
              <span>NEW TO LEARNHUB?</span>
            </div>

            <Link to="/register" className="login-register-button">
              Create your account
              <ArrowRight size={17} />
            </Link>

            <p className="login-bottom-text">
              By continuing, you agree to use LearnHub responsibly
              and respectfully.
            </p>

          </div>
        </div>

      </section>
    </main>
  );
}
