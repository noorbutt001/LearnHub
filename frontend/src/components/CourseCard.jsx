import React from "react";
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, UserRound } from 'lucide-react';

export default function CourseCard({ course }) {
  const price = Number(course.price) === 0 ? 'Free' : `Rs. ${Number(course.price).toLocaleString()}`;
  return (
    <article className="course-card">
      <div className="course-art"><span className="course-art-icon"><BookOpen size={27}/></span><span className="course-category">{course.category}</span></div>
      <div className="course-card-body">
        <div className="course-card-top"><span className="eyebrow">FEATURED LEARNING</span><span className="price">{price}</span></div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-card-footer">
          <span className="instructor"><UserRound size={15}/> {course.instructor?.name || 'LearnHub Instructor'}</span>
          <Link className="text-link" to={`/courses/${course._id}`}>View course <ArrowUpRight size={16}/></Link>
        </div>
      </div>
    </article>
  );
}
