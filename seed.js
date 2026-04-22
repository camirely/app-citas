const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });
const Appointment = require('./backend/src/models/Appointment');

const seedData = [
  {
    patientName: 'Juan Perez',
    doctorName: 'Dr. Garcia',
    date: new Date('2026-04-25T00:00:00Z'),
    startTime: '10:00',
    endTime: '11:00',
    reason: 'Chequeo general',
    status: 'scheduled'
  },
  {
    patientName: 'Maria Lopez',
    doctorName: 'Dr. Lopez',
    date: new Date('2026-04-25T00:00:00Z'),
    startTime: '10:00',
    endTime: '11:00',
    reason: 'Consulta cardiología',
    status: 'scheduled'
  }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/citas_db')
  .then(async () => {
    console.log('Connected to DB for seeding...');
    await Appointment.deleteMany({});
    await Appointment.insertMany(seedData);
    console.log('Database seeded!');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error seeding DB:', err);
    mongoose.connection.close();
  });
