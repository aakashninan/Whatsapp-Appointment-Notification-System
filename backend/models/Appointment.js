const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, default: 'pending' }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);