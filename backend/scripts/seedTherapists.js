const mongoose = require('mongoose');
const Therapist = require('../models/Therapist');
const config = require('../config/config');

const therapistData = [
  {
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@example.com',
    password: 'password123',
    specialization: ['Anxiety', 'Depression'],
    bio: 'Experienced therapist specializing in anxiety and depression treatment.',
    experience: 10,
    rating: 4.8,
    availability: [{ day: 'Monday', slots: [{ startTime: '09:00', endTime: '17:00' }] }]
  },
  {
    name: 'Dr. John Smith',
    email: 'john.smith@example.com',
    password: 'password123',
    specialization: ['Stress', 'Self-Esteem'],
    bio: 'Counselor focused on stress management and confidence building.',
    experience: 8,
    rating: 4.6,
    availability: [{ day: 'Tuesday', slots: [{ startTime: '10:00', endTime: '16:00' }] }]
  }
];

async function seed() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Therapist.deleteMany({});
    console.log('Cleared existing therapists');

    const created = [];
    for (const therapist of therapistData) {
      const createdTherapist = new Therapist(therapist);
      await createdTherapist.save();
      created.push(createdTherapist);
    }
    console.log(`Seeded ${created.length} therapists`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
