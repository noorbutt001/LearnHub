
import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Target,
  Rocket,
  Lightbulb,
  PlayCircle,
  Radio,
  ClipboardCheck,
  Megaphone,
  MessageCircle,
  BarChart3,
  Code2,
  Globe,
  Heart,
  Mail,
  Github,
  Linkedin,
  ArrowRight,
  CheckCircle2,
  Users,
  Laptop,
  Sparkles,
  Layers3,
  ExternalLink
} from 'lucide-react';

import './About.css';

const technologies = [
  {
    name: 'React',
    description: 'Frontend interface',
    url: 'https://react.dev/',
    icon: '⚛️'
  },
  {
    name: 'Vite',
    description: 'Frontend tooling',
    url: 'https://vite.dev/',
    icon: '⚡'
  },
  {
    name: 'Node.js',
    description: 'JavaScript runtime',
    url: 'https://nodejs.org/',
    icon: '🟢'
  },
  {
    name: 'Express.js',
    description: 'Backend framework',
    url: 'https://expressjs.com/',
    icon: '🚀'
  },
  {
    name: 'MongoDB',
    description: 'Database',
    url: 'https://www.mongodb.com/docs/',
    icon: '🍃'
  },
  {
    name: 'Mongoose',
    description: 'Database modeling',
    url: 'https://mongoosejs.com/docs/',
    icon: '🔗'
  },
  {
    name: 'Socket.IO',
    description: 'Real-time communication',
    url: 'https://socket.io/docs/v4/',
    icon: '💬'
  },
  {
    name: 'Cloudinary',
    description: 'Media management',
    url: 'https://cloudinary.com/documentation',
    icon: '☁️'
  }
];

const features = [
  {
    icon: PlayCircle,
    title: 'Video Lessons',
    description: 'Access uploaded lessons and supported YouTube or external video content.',
    color: 'purple'
  },
  {
    icon: Radio,
    title: 'Live Classes',
    description: 'Find scheduled sessions and join through the instructor’s meeting link.',
    color: 'pink'
  },
  {
    icon: ClipboardCheck,
    title: 'Assignments',
    description: 'Submit assignments and receive grades and instructor feedback.',
    color: 'blue'
  },
  {
    icon: Megaphone,
    title: 'Announcements',
    description: 'Stay informed about course updates and important messages.',
    color: 'orange'
  },
  {
    icon: MessageCircle,
    title: 'Live Chat',
    description: 'Communicate with course participants through real-time chat.',
    color: 'green'
  },
  {
    icon: BarChart3,
    title: 'Progress Tracking',
    description: 'Monitor lesson completion and learning progress.',
    color: 'violet'
  }
];

const objectives = [
  'Make organized online learning resources easier to access.',
  'Provide a central place for lessons, notes and course materials.',
  'Support interaction between students and instructors.',
  'Make assignment submission, grading and feedback more organized.',
  'Help instructors monitor student participation and progress.',
  'Create a responsive learning experience across different devices.'
];

function EducationIllustration() {
  return (
    <div className="about-illustration" aria-label="Online learning illustration">
      <div className="about-illustration-orbit orbit-one" />
      <div className="about-illustration-orbit orbit-two" />

      <div className="about-floating-icon floating-book">
        <BookOpen size={27} />
      </div>

      <div className="about-floating-icon floating-bulb">
        <Lightbulb size={27} />
      </div>

      <div className="about-floating-icon floating-play">
        <PlayCircle size={29} />
      </div>

      <div className="about-illustration-plant">
        <span>🌿</span>
      </div>

      <div className="about-illustration-books">
        <span />
        <span />
        <span />
      </div>

      <div className="about-laptop">
        <div className="about-laptop-screen">
          <div className="about-laptop-logo">
            <GraduationCap size={62} />
          </div>
          <span>LearnHub</span>
          <small>Learn • Practice • Grow</small>
        </div>
        <div className="about-laptop-base" />
      </div>

      <div className="about-illustration-caption">
        <Sparkles size={17} />
        Knowledge opens new possibilities
      </div>
    </div>
  );
}

export default function About() {
  return (
    <main className="about-page">

      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-background-shape" />

        <div className="about-hero-content">
          <span className="about-eyebrow">
            <Sparkles size={15} />
            Discover LearnHub
          </span>

          <h1>
            About <span>LearnHub</span>
          </h1>

          <h2>Learn. Practice. Grow.</h2>

          <p>
            A modern and interactive online learning platform designed
            to bring students, instructors and learning resources
            together in one accessible digital environment.
          </p>

          <div className="about-hero-actions">
            <Link to="/courses" className="about-primary-button">
              Explore Courses <ArrowRight size={18} />
            </Link>

            <a href="#why-learnhub" className="about-secondary-button">
              Discover Our Story
            </a>
          </div>

          <div className="about-hero-note">
            <CheckCircle2 size={17} />
            A learning environment built around connection and growth.
          </div>
        </div>

        <EducationIllustration />
      </section>

      <div className="about-content">

        {/* DEVELOPER PROFILE */}
        <section className="about-profile-section">
          <div className="about-profile-avatar">
            <div className="about-avatar-decoration">
              <GraduationCap size={65} />
            </div>
            <span>NS</span>
            <div className="about-avatar-status">
              <CheckCircle2 size={17} />
            </div>
          </div>

          <div className="about-profile-details">
            <span className="about-section-label">THE DEVELOPER</span>
            <h2>Noor Semab</h2>
            <h3>Designer and Developer of LearnHub</h3>

            <p>
              Hello! I am Noor Semab, the developer behind LearnHub.
              I am passionate about computer science, technology and
              creating digital solutions that can make everyday tasks
              easier and more accessible.
            </p>

            <p>
              Through this project, I brought together frontend
              development, backend programming, database management
              and real-time communication to develop a practical
              online learning platform.
            </p>

            <div className="about-profile-links">
              <a href="mailto:noor.semab.butt@gmail.com">
                <Mail size={17} />
                Email
              </a>

              <a
                href="https://github.com/noorbutt001"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={17} />
                GitHub
              </a>

              <a
                href="https://www.linkedin.com/in/noorsemab/"
                target="_blank"
                rel="noreferrer"
              >
                <Linkedin size={17} />
                LinkedIn
              </a>
            </div>
          </div>

          <div className="about-profile-quote">
            <span>“</span>
            <p>
              Learn something. Build something.
              Become something.
            </p>
            <small>— Noor Semab</small>
          </div>
        </section>

        {/* WHY */}
        <section className="about-story-grid" id="why-learnhub">
          <article className="about-info-card about-why-card">
            <div className="about-card-icon">
              <Lightbulb size={25} />
            </div>

            <div>
              <span className="about-section-label">THE STORY</span>
              <h2>Why I Built LearnHub</h2>

              <p>
                Education is an important part of personal and
                professional development, but finding and managing
                learning resources can sometimes be difficult.
              </p>

              <p>
                Students may need to visit different websites or
                applications to watch lessons, access notes, communicate
                with instructors, submit assignments and check their
                learning progress. This can make the learning process
                disconnected and difficult to manage.
              </p>

              <p>
                I built LearnHub to bring these important learning
                activities into one organized platform. Instead of
                treating video lessons, live sessions, assignments
                and communication as separate activities, LearnHub
                connects them within a single learning environment.
              </p>

              <p>
                My aim was to develop more than a basic course website.
                I wanted to create a practical learning management
                system where students can participate in their courses
                and instructors can manage educational content and
                monitor student activity.
              </p>
            </div>
          </article>

          <article className="about-info-card about-problem-card">
            <div className="about-card-icon">
              <Target size={25} />
            </div>

            <span className="about-section-label">THE CHALLENGE</span>
            <h2>The Problem LearnHub Addresses</h2>

            <p>
              Traditional online learning experiences can become
              fragmented when course materials, communication,
              assignments and progress information are spread
              across different tools.
            </p>

            <ul className="about-check-list">
              <li>
                <CheckCircle2 size={17} />
                Difficulty organizing learning materials.
              </li>
              <li>
                <CheckCircle2 size={17} />
                Limited interaction during online learning.
              </li>
              <li>
                <CheckCircle2 size={17} />
                Disconnected assignment and feedback processes.
              </li>
              <li>
                <CheckCircle2 size={17} />
                Difficulty monitoring course progress.
              </li>
              <li>
                <CheckCircle2 size={17} />
                Separate tools for students and instructors.
              </li>
            </ul>

            <p className="about-card-conclusion">
              LearnHub addresses these challenges by connecting
              essential learning and teaching activities in one place.
            </p>
          </article>
        </section>

        {/* PURPOSE AND OBJECTIVES */}
        <section className="about-purpose-section">
          <div className="about-section-heading">
            <span className="about-section-label">OUR DIRECTION</span>
            <h2>Purpose, Vision and Objectives</h2>
            <p>
              The ideas and goals behind the development of LearnHub.
            </p>
          </div>

          <div className="about-purpose-grid">
            <article className="about-purpose-card">
              <div className="about-card-icon">
                <Rocket size={25} />
              </div>
              <h3>Our Purpose</h3>
              <p>
                To provide a centralized and interactive learning
                platform where students can access course content,
                participate in learning activities and communicate
                with instructors, while instructors can organize
                and manage their courses.
              </p>
            </article>

            <article className="about-purpose-card">
              <div className="about-card-icon">
                <Globe size={25} />
              </div>
              <h3>Our Vision</h3>
              <p>
                To contribute to a more connected digital learning
                experience where educational resources, communication
                and learning management are brought together through
                accessible web technology.
              </p>
            </article>

            <article className="about-purpose-card">
              <div className="about-card-icon">
                <Target size={25} />
              </div>
              <h3>Our Objectives</h3>
              <ul className="about-check-list">
                {objectives.map((objective, index) => (
                  <li key={index}>
                    <CheckCircle2 size={16} />
                    {objective}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* FEATURES */}
        <section className="about-features-section">
          <div className="about-section-heading">
            <span className="about-section-label">WHAT IT OFFERS</span>
            <h2>Key Features of LearnHub</h2>
            <p>
              Tools designed to support students and instructors
              throughout the learning process.
            </p>
          </div>

          <div className="about-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  className={`about-feature-card feature-${feature.color}`}
                  key={feature.title}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="about-feature-icon">
                    <Icon size={26} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* USER ROLES */}
        <section className="about-roles-section">
          <div className="about-section-heading">
            <span className="about-section-label">A PLATFORM FOR EVERYONE</span>
            <h2>Who Is LearnHub For?</h2>
            <p>
              LearnHub supports different responsibilities through
              role-based learning and management experiences.
            </p>
          </div>

          <div className="about-roles-grid">
            <article className="about-role-card">
              <Users size={29} />
              <h3>Students</h3>
              <p>
                Explore courses, access lessons and notes, join
                scheduled classes, submit assignments, communicate
                with instructors and follow learning progress.
              </p>
            </article>

            <article className="about-role-card">
              <GraduationCap size={29} />
              <h3>Instructors</h3>
              <p>
                Create and manage courses, publish lessons, share
                learning resources, schedule classes, create
                assignments and review student submissions.
              </p>
            </article>

            <article className="about-role-card">
              <Layers3 size={29} />
              <h3>Administrators</h3>
              <p>
                Manage platform users and course information,
                oversee platform activity and support the
                administration of the learning environment.
              </p>
            </article>
          </div>
        </section>

        {/* TECHNOLOGY */}
        <section className="about-tech-section">
          <div className="about-section-heading">
            <span className="about-section-label">BEHIND THE PLATFORM</span>
            <h2>Technologies and References</h2>
            <p>
              LearnHub was developed using modern web technologies.
              The following official documentation provides technical
              references for these tools and frameworks.
            </p>
          </div>

          <div className="about-tech-grid">
            {technologies.map((technology) => (
              <a
                href={technology.url}
                target="_blank"
                rel="noreferrer"
                className="about-tech-card"
                key={technology.name}
              >
                <span className="about-tech-symbol">
                  {technology.icon}
                </span>

                <span className="about-tech-information">
                  <strong>{technology.name}</strong>
                  <small>{technology.description}</small>
                </span>

                <ExternalLink size={15} className="about-tech-external" />
              </a>
            ))}
          </div>

          <div className="about-reference-note">
            <BookOpen size={20} />
            <p>
              These links lead to official documentation and learning
              resources for understanding the technologies used in
              the project. They are provided as technical references
              for further reading.
            </p>
          </div>
        </section>

        {/* WHAT MAKES IT SPECIAL */}
        <section className="about-special-section">
          <div className="about-special-icon">
            <Laptop size={34} />
          </div>

          <div>
            <span className="about-section-label">THE LEARNHUB APPROACH</span>
            <h2>More Than Just a Course Website</h2>

            <p>
              LearnHub combines course management, learning resources,
              student participation, instructor communication,
              assignment handling and progress monitoring into one
              connected web application. Its goal is to make the
              learning journey easier to organize for both sides
              of the classroom.
            </p>
          </div>

          <div className="about-special-decoration">
            <span>Learn.</span>
            <span>Practice.</span>
            <span>Grow.</span>
          </div>
        </section>

        {/* CONTACT */}
        <section className="about-contact-section">
          <div>
            <span className="about-section-label">LET'S CONNECT</span>
            <h2>Have a Question or Want to Connect?</h2>
            <p>
              Feel free to reach out or explore my developer profiles.
              I welcome constructive feedback and opportunities to
              learn, collaborate and build meaningful projects.
            </p>
          </div>

          <a
            className="about-primary-button"
            href="mailto:noor.semab.butt@gmail.com"
          >
            Contact Me <ArrowRight size={18} />
          </a>
        </section>

      </div>

      {/* PAGE FOOTER */}
      <footer className="about-page-footer">
        <div className="about-footer-brand">
          <div className="about-footer-logo">
            <GraduationCap size={34} />
            <span>LearnHub</span>
          </div>

          <p>Learn Today. Lead Tomorrow.</p>
        </div>

        <div className="about-footer-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Sign Up</Link>
        </div>

        <div className="about-footer-socials">
          <a
            href="https://github.com/noorbutt001"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <Github size={19} />
          </a>

          <a
            href="https://www.linkedin.com/in/noorsemab/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <Linkedin size={19} />
          </a>

          <a
            href="mailto:noor.semab.butt@gmail.com"
            aria-label="Email"
          >
            <Mail size={19} />
          </a>
        </div>

        <div className="about-footer-bottom">
          <span>
            © {new Date().getFullYear()} LearnHub. All rights reserved.
          </span>

          <span>
            Designed and developed with <Heart size={13} /> by Noor Semab.
          </span>
        </div>
      </footer>
    </main>
  );
}
