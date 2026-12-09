const Appointment = require('../models/Appointment');
const DonorProfile = require('../models/DonorProfile');

// POST /appointments - Donor books an appointment
exports.createAppointment = async (req, res) => {
  try {
    const { centerId, date, timeSlot, notes } = req.body;
    const donorId = req.user.id;

    if (!centerId || !date || !timeSlot) {
      return res.status(400).json({ message: 'centerId, date and timeSlot are required' });
    }

    const donor = await DonorProfile.findOne({ user: donorId });
    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    const appointment = await Appointment.create({
      donor: donor._id,
      user: donorId,
      center: centerId,
      date,
      timeSlot,
      notes,
      status: 'scheduled'
    });

    return res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /appointments/me - Donor sees own appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user.id }).sort({ date: 1 });
    return res.status(200).json(appointments);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
