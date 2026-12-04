const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controllers');
const auth = require('../middleware/auth');

router.post('/', auth, appointmentController.createAppointment);
router.get('/me', auth, appointmentController.getMyAppointments);

module.exports = router;
// PATCH /appointments/:id/confirm - Center/Admin confirms appointment
exports.confirmAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.status = 'confirmed';
    await appointment.save();

    return res.status(200).json({
      message: 'Appointment confirmed',
      appointment
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PATCH /appointments/:id/cancel
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    return res.status(200).json({ message: 'Appointment cancelled', appointment });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

router.patch('/:id/confirm', auth, appointmentController.confirmAppointment);
router.patch('/:id/cancel', auth, appointmentController.cancelAppointment);
