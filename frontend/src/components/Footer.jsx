
import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Heart,
  GraduationCap
} from 'lucide-react';

import './Footer.css';

export default function Footer() {
  return (
    <footer className="learnhub-footer">

      <div className="footer-container">

        <div className="footer-main">

          {/* Brand */}
          <div className="footer-column footer-about">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon">
                <BookOpen size={23} />
              </span>
              <span>LearnHub</span>
            </Link>

            <p className="footer-description">
              Learn new skills, discover opportunities, and build
              your future. LearnHub brings students and instructors
              together through accessible online education.
            </p>

            <div className="footer-tagline">
              <GraduationCap size={18} />
              <span>Learn today. Lead tomorrow.</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="footer-column">
            <h3>Explore</h3>

            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/courses">Browse Courses</Link></li>
              <li><Link to="/about">About LearnHub</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Get Started</Link></li>
            </ul>
          </div>

          {/* Project */}
          <div className="footer-column">
            <h3>LearnHub</h3>

            <ul className="footer-links">
              <li><Link to="/courses">Online Learning</Link></li>
              <li><Link to="/register">Become a Student</Link></li>
              <li><Link to="/register">Become an Instructor</Link></li>
              <li><Link to="/about">Project Information</Link></li>
            </ul>
          </div>

          {/* Contact and Social */}
          <div className="footer-column footer-connect">
            <h3>Let's Connect</h3>

            <p className="footer-connect-text">
              Have a question or want to connect? Find me through
              the links below.
            </p>

            <a
              href="mailto:noor.semab.butt@gmail.com"
              className="footer-email"
            >
              <Mail size={17} />
              <span>Send an email</span>
              <ArrowUpRight size={15} />
            </a>

            <div className="footer-socials">
              <a
                href="https://github.com/noorbutt001"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                <Github size={20} />
              </a>

              <a
                href="https://www.linkedin.com/in/noorsemab/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <Linkedin size={20} />
              </a>

              <a
                href="mailto:noor.semab.butt@gmail.com"
                aria-label="Email"
                title="Email"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>

        </div>

        {/* Developer strip */}
        <div className="footer-developer-strip">
          <div>
            <span className="footer-developer-label">DEVELOPED BY</span>
            <strong>Noor Semab</strong>
          </div>

          <span className="footer-project-label">
            A learning platform built to make education accessible.
          </span>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <p>© 2026 LearnHub. All rights reserved.</p>

          <p className="footer-made-with">
            Made with <Heart size={14} fill="currentColor" /> by Noor Semab
          </p>
        </div>

      </div>

    </footer>
  );
}
