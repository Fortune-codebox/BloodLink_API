const Donation = require('../models/Donation');
const DonorProfile = require('../models/DonorProfile');
const bloodBagService = require('../services/bloodBagService');

// POST /donations - Record a completed donation
exports.createDonation = async (req, res) => {
  try {
    const { appointmentId, centerId, bloodType, volumeMl, donatedAt } = req.body;
    const donorId = req.user.id;
    const donationDate = donatedAt ? new Date(donatedAt) : new Date();

    const donor = await DonorProfile.findOne({ user: donorId });
    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    // Check eligibility - donor with recent donation excluded
    if (donor.nextEligibleDate && new Date(donor.nextEligibleDate) > donationDate) {
      return res.status(400).json({
        message: 'Donor not eligible yet',
        nextEligibleDate: donor.nextEligibleDate
      });
    }

    const donation = await Donation.create({
      donor: donor._id,
      user: donorId,
      appointment: appointmentId,
      center: centerId,
      bloodType: bloodType || donor.bloodType,
      volumeMl: volumeMl || 450,
      donatedAt: donationDate,
      status: 'completed'
    });

    // CRITICAL: update DonorProfile - +90 days, available = false
    const nextEligibleDate = new Date(donationDate);
    nextEligibleDate.setDate(nextEligibleDate.getDate() + 90);

    donor.nextEligibleDate = nextEligibleDate;
    donor.available = false;
    donor.lastDonationDate = donationDate;
    await donor.save();

    // Call Bag Creation
    let bag = null;
    try {
      if (bloodBagService && bloodBagService.createBag) {
        bag = await bloodBagService.createBag({
          donationId: donation._id,
          donorId: donor._id,
          bloodType: donation.bloodType,
          centerId,
          donatedAt: donationDate
        });
      }
    } catch (bagError) {
      console.error('Bag creation failed:', bagError.message);
    }

    return res.status(201).json({
      message: 'Donation recorded successfully',
      donation,
      nextEligibleDate,
      bag
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /donations/me
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.user.id }).sort({ donatedAt: -1 });
    return res.status(200).json(donations);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
