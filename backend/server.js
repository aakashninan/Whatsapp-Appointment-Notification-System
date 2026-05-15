require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const twilio = require('twilio');
const Appointment = require('./models/Appointment');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("DB Error:", err));

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

// 1. Submit Appointment
app.post('/api/appointments', async (req, res) => {
  try {
    const newAppt = new Appointment(req.body);
    await newAppt.save();
    res.status(201).json(newAppt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get All (For Admin Dashboard)
app.get('/api/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find();
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Approve & Send WhatsApp
app.put('/api/appointments/approve/:id', async (req, res) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id, 
      { status: 'approved' }, 
      { new: true }
    );

    await client.messages.create({
      from: process.env.TWILIO_PHONE,
      to: `whatsapp:${appt.phoneNumber}`,
      body: `Hello ${appt.patientName}, your appointment on ${appt.date} is APPROVED.`
    });

    res.json({ message: "WhatsApp sent!", appt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));