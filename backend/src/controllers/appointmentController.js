const Appointment = require('../models/Appointment');

const checkConflict = async (doctorName, date, startTime, endTime, excludeId = null) => {
  // Find appointments for the same doctor and same date
  const query = {
    doctorName,
    date,
    status: { $ne: 'cancelled' } // assuming cancelled appointments don't cause conflict
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingAppointments = await Appointment.find(query);
  
  const conflicts = existingAppointments.filter(app => {
    return (startTime < app.endTime) && (endTime > app.startTime);
  });

  return conflicts;
};

// Create
exports.createAppointment = async (req, res) => {
  try {
    const { patientName, doctorName, date, startTime, endTime, reason, status } = req.body;
    
    // Validate time
    if (startTime >= endTime) {
      return res.status(400).json({ error: 'endTime must be after startTime' });
    }

    // Validate date not in past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDate = new Date(date);
    if (appointmentDate < today) {
      return res.status(400).json({ error: 'Date cannot be in the past' });
    }

    // Check conflict
    const conflicts = await checkConflict(doctorName, appointmentDate, startTime, endTime);
    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'Conflict with existing appointments', conflicts });
    }

    const appointment = new Appointment(req.body);
    await appointment.save();
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Read all
exports.getAppointments = async (req, res) => {
  try {
    const { date, doctorName, status } = req.query;
    const query = {};
    if (date) query.date = new Date(date);
    if (doctorName) query.doctorName = doctorName;
    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ date: 1, startTime: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Read one
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Not found' });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update
exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { doctorName, date, startTime, endTime } = req.body;
    
    // We should fetch the current appointment to merge fields for conflict check
    const current = await Appointment.findById(id);
    if (!current) return res.status(404).json({ error: 'Not found' });

    const checkDoctor = doctorName || current.doctorName;
    const checkDate = date ? new Date(date) : current.date;
    const checkStart = startTime || current.startTime;
    const checkEnd = endTime || current.endTime;
    
    // Validations (only if changing times/dates)
    if (checkStart >= checkEnd) {
       return res.status(400).json({ error: 'endTime must be after startTime' });
    }

    const conflicts = await checkConflict(checkDoctor, checkDate, checkStart, checkEnd, id);
    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'Conflict with existing appointments', conflicts });
    }

    const updated = await Appointment.findByIdAndUpdate(id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete
exports.deleteAppointment = async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Check conflicts endpoint
exports.checkConflictsEndpoint = async (req, res) => {
  try {
    const { doctorName, date, startTime, endTime, excludeId } = req.query;
    if (!doctorName || !date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Missing required query parameters' });
    }
    const conflicts = await checkConflict(doctorName, new Date(date), startTime, endTime, excludeId);
    res.json(conflicts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
