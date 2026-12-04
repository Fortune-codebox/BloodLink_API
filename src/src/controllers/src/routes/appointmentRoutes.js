const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controllers');
const auth = require('../middleware/auth');

router.post('/', auth, appointmentController.createAppointment);
router.get('/me', auth, appointmentController.getMyAppointments);

module.exports = router;
