const mongoose = require('mongoose');
const config = require('../config/config');
const Therapist = require('../models/Therapist');
const TimeSlot = require('../models/TimeSlot');

mongoose.connect(config.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');

    try {
      const therapists = await Therapist.find();
      console.log(`Found ${therapists.length} therapists. Generating time slots...`);

      for (const therapist of therapists) {
        console.log(`Generating slots for ${therapist.name}...`);
        
        const slots = [];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + 1);

        let slotsCreated = 0;

        for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
          const slotDate = new Date(startDate);
          slotDate.setDate(slotDate.getDate() + dayOffset);

          if (slotDate.getDay() === 0 || slotDate.getDay() === 6) continue;

          const timeSlots = [
            { start: '09:00', end: '10:00' },
            { start: '10:00', end: '11:00' },
            { start: '11:00', end: '12:00' },
            { start: '12:00', end: '13:00' },
            { start: '13:00', end: '14:00' },
            { start: '14:00', end: '15:00' },
            { start: '15:00', end: '16:00' },
            { start: '16:00', end: '17:00' }
          ];

          for (const timeSlot of timeSlots) {
            const uniqueSlot = `${therapist._id}-${slotDate.toISOString().split('T')[0]}-${timeSlot.start}`;

            try {
              await TimeSlot.findOneAndUpdate(
                { uniqueSlot },
                {
                  $setOnInsert: {
                    therapistId: therapist._id,
                    date: slotDate,
                    startTime: timeSlot.start,
                    endTime: timeSlot.end,
                    isBooked: false,
                    uniqueSlot
                  }
                },
                { upsert: true, new: true }
              );
              slotsCreated++;
            } catch (err) {
              if (err.code !== 11000) throw err;
            }
          }
        }

        console.log(`Created ${slotsCreated} slots for ${therapist.name}`);
      }

      console.log('✅ Time slots seeded successfully!');
      process.exit(0);
    } catch (err) {
      console.error('Error seeding slots:', err);
      process.exit(1);
    }
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
