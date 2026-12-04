const express = require('express');
const router = express.Router();
const donationController = require('../controllers/donation.controllers');
const auth = require('../middleware/auth');

router.post('/', auth, donationController.createDonation);
router.get('/me', auth, donationController.getMyDonations);

module.exports = router;
