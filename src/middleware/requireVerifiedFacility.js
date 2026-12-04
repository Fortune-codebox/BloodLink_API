import { FacilityStaff, Facility } from "../models/index.js";

export async function requireVerifiedFacility(req, res, next) {
    try {
        const staff = await FacilityStaff.findOne({
        where: {userId: req.user.id}
    })

    if (!staff) {
        return res.status(403).json({
            status: 'fail',
            message: 'You are not registered as a facility staff!'
        })
    }
    const facility = await Facility.findByPk(staff.facilityId)
    if(!facility || facility.verificationStatus !== 'verified') {
        return res.status(403).json({
            status: 'fail',
            message: "Facility is not verified!"
        })
    }

    req.facility = facility;
    req.facilityStaff = staff;
    next()
    } catch (error) {
        next(error)
    }
    
}