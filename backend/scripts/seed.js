require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env first.');
  await mongoose.connect(process.env.MONGODB_URI);
  let instructor = await User.findOne({ email: 'instructor@learnhub.demo' });
  if (!instructor) {
    instructor = await User.create({
      name: 'LearnHub Instructor',
      email: 'instructor@learnhub.demo',
      password: await bcrypt.hash('LearnHub123!', 12),
      role: 'instructor'
    });
  }
  const samples = [
    {
      title: 'Web Development with MERN',
      description: 'Build modern full-stack applications using MongoDB, Express, React and Node.js. Learn how frontend and backend communicate through REST APIs.',
      category: 'Web Development', price: 0
    },
    {
      title: 'JavaScript Fundamentals',
      description: 'Understand variables, functions, arrays, objects, DOM events and modern JavaScript features through practical examples.',
      category: 'Programming', price: 1500
    },
    {
      title: 'Database Design with MongoDB',
      description: 'Learn document databases, collections, schema design, Mongoose models, validation and common database operations.',
      category: 'Database', price: 2000
    }
  ];
  for (const item of samples) {
    const exists = await Course.exists({ title: item.title, instructor: instructor._id });
    if (!exists) await Course.create({ ...item, instructor: instructor._id });
  }
  console.log('Sample courses are ready.');
  console.log('Demo instructor: instructor@learnhub.demo / LearnHub123!');
  await mongoose.disconnect();
}
seed().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
