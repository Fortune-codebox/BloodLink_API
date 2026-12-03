import {DonorProfile, BloodGroup} from '../models/index.js'


export const createDonorProfile = async (req,res,next) => {
    try {
        const {bloodGroupId, sex, dateOfBirth, location, lat, lng, radiusKm, available} = req.body;
        let group = null;
        if (bloodGroupId){
            group = await BloodGroup.findByPk(bloodGroupId);
        }

        if (!group) {

            return res.status(400).json({ message: 'Invalid blood group' });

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

export const updateDonorProfile = async (req,res,next) => {
    
}