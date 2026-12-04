import {DonorProfile, BloodGroup, Donation} from '../models/index.js'


export const createDonorProfile = async (req,res,next) => {
    try {
        const {bloodGroupId, sex, dateOfBirth, location, lat, lng, radiusKm, available} = req.body;
        let group = null;
        if (bloodGroupId){
            group = await BloodGroup.findByPk(bloodGroupId);
        }

        if (!group) {

            return res.status(400).json({
                status: "fail",
                message: 'Invalid blood group' 
            });

        }
        const profile = await DonorProfile.create({
            userId: req.user.id, // from JWT
            bloodGroupId: bloodGroupId ?? null,
            dateOfBirth: dateOfBirth ?? null,
            sex: sex ?? null,
            location: location ?? null,
            lat: lat ?? null,
            lng: lng ?? null,
            radiusKm: radiusKm ?? 15,
            available: available ?? true,
        });

        res.status(201).json({
            status: 'success',
            data: {
                profile,
            }
        });
        
    } catch (error) {
        next(error);
    }
}

export const updateDonorProfile = async (req, res, next) => {
  try {
    //Find MY profile (from JWT and not from URL)
    const profile = await DonorProfile.findOne({
      where: { userId: req.user.id },
    });

    if (!profile) {
      return res.status(404).json({
        status: "fail",
        message: 'Donor profile not found — create one first with POST /donors/profile',
      });
    }


    const {
      bloodGroupId, sex, dateOfBirth,
      location, lat, lng, radiusKm, available,
    } = req.body;

    // If bloodGroupId is being changed
    if (bloodGroupId !== undefined && profile.bloodGroupId !== bloodGroupId) {
      const group = await BloodGroup.findByPk(bloodGroupId);
      if (!group) {
        return res.status(400).json({ status: "fail", message: 'Invalid blood group' });
      }
      profile.bloodGroupId = bloodGroupId;

      // Changing blood group invalidates prior verification
      profile.bloodGroupVerified = false;
      profile.bloodGroupVerifiedAt = null;
    }

    // Partial update — only fields actually sent
    if (sex !== undefined) profile.sex = sex;
    if (dateOfBirth !== undefined) profile.dateOfBirth = dateOfBirth;
    if (location !== undefined) profile.location = location;
    if (lat !== undefined) profile.lat = lat;
    if (lng !== undefined) profile.lng = lng;
    if (radiusKm !== undefined) profile.radiusKm = radiusKm;
    if (available !== undefined) profile.available = available;

    await profile.save();

    return res.status(200).json({
      status: 'success',
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
};


export const getDonorHistory = async (req, res, next) => {
  try {
    const profile = await DonorProfile.findByPk(req.params.id, {
      include: [
        {
          model: Donation,
          as: 'donations',
          attributes: ['id', 'facilityId', 'donatedAt', 'outcome', 'deferralReason'],
          separate: true,  // avoids duplication with hasMany
          order: [['donatedAt', 'DESC']],
        },
      ],
    });

    if (!profile) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Access control — only the owner or an admin
    const isOwner = profile.userId === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You can only view your own history' });
    }

    return res.status(200).json({
      status: 'success',
      data: {
        totalDonations: profile.totalDonations,
        nextEligibleDate: profile.nextEligibleDate,
        donations: profile.donations,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDonorEligibility = async (req, res, next) => {
  try {
    const profile = await DonorProfile.findByPk(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    const today = new Date();
    const nextEligible = profile.nextEligibleDate
      ? new Date(profile.nextEligibleDate)
      : null;

    const isEligible = profile.status === 'active'
      && profile.available
      && (!nextEligible || nextEligible <= today);

    const daysUntilEligible = isEligible || !nextEligible
      ? 0
      : Math.ceil((nextEligible - today) / (1000 * 60 * 60 * 24));

    return res.status(200).json({
      status: 'success',
      data: {
        eligible: isEligible,
        status: profile.status,
        available: profile.available,
        nextEligibleDate: profile.nextEligibleDate,
        daysUntilEligible,
      },
    });
  } catch (error) {
    next(error);
  }
};

