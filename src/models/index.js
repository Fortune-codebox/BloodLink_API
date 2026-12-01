import sequelize from '../config/database.js';

// Core
import User from './User.js';
import DonorProfile from './DonorProfile.js';
import BloodGroup from './BloodGroup.js';
import CompatibilityRule from './CompatibilityRule.js';

// Facilities & roles
import Facility from './Facility.js';
import FacilityStaff from './FacilityStaff.js';
import FamilyRequester from './FamilyRequester.js';
import Admin from './Admin.js';

// Requests & matching
import BloodRequest from './BloodRequest.js';
import RequestMatch from './RequestMatch.js';
import Response from './Response.js';
import Appointment from './Appointment.js';
import Donation from './Donation.js';

// Drives
import BloodDrive from './BloodDrive.js';
import DriveSlot from './DriveSlot.js';
import DriveRegistration from './DriveRegistration.js';

// Cross-cutting
import Notification from './Notification.js';
import Report from './Report.js';
import ActivityLog from './ActivityLog.js';

// QR / Lab anti-fraud extension
import Lab from './Lab.js';
import BloodBag from './BloodBag.js';
import LabScan from './LabScan.js';
import LabResult from './LabResult.js';
import ChainOfCustody from './ChainOfCustody.js';

//USER ↔ ROLE PROFILES (one-to-one)  — CASCADE
User.hasOne(DonorProfile, { foreignKey: 'userId', as: 'donorProfile',    onDelete: 'CASCADE', onUpdate: 'CASCADE' });
DonorProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(FacilityStaff, { foreignKey: 'userId', as: 'facilityStaff',   onDelete: 'CASCADE', onUpdate: 'CASCADE' });
FacilityStaff.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(FamilyRequester, { foreignKey: 'userId', as: 'familyRequester', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
FamilyRequester.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Admin,{ foreignKey: 'userId', as: 'admin', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Admin.belongsTo(User,{ foreignKey: 'userId', as: 'user' });

//BLOOD GROUPS & COMPATIBILITY
// Donor keeps existing even if a blood group is re-seeded — null the link
BloodGroup.hasMany(DonorProfile, { foreignKey: 'bloodGroupId', as: 'donors',   onDelete: 'SET NULL', onUpdate: 'CASCADE' });
DonorProfile.belongsTo(BloodGroup, { foreignKey: 'bloodGroupId', as: 'bloodGroup' });

// Requests must never be orphaned by deleting a blood group
BloodGroup.hasMany(BloodRequest, { foreignKey: 'bloodGroupId', as: 'requests', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
BloodRequest.belongsTo(BloodGroup, { foreignKey: 'bloodGroupId', as: 'bloodGroup' });

// Compatibility rules are core medical logic — block deletion
BloodGroup.hasMany(CompatibilityRule, { foreignKey: 'donorGroupId',     as: 'donorRules',     onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
BloodGroup.hasMany(CompatibilityRule, { foreignKey: 'recipientGroupId', as: 'recipientRules', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
CompatibilityRule.belongsTo(BloodGroup, { foreignKey: 'donorGroupId',     as: 'donorGroup' });
CompatibilityRule.belongsTo(BloodGroup, { foreignKey: 'recipientGroupId', as: 'recipientGroup' });

//FACILITIES
Facility.hasMany(FacilityStaff, { foreignKey: 'facilityId', as: 'staff',    onDelete: 'CASCADE',  onUpdate: 'CASCADE' });
FacilityStaff.belongsTo(Facility, { foreignKey: 'facilityId', as: 'facility' });


// Medical requests are records — block facility hard-delete (use status='suspended' instead)
Facility.hasMany(BloodRequest, { foreignKey: 'facilityId', as: 'requests', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
BloodRequest.belongsTo(Facility,  { foreignKey: 'facilityId', as: 'facility' });

Facility.hasMany(BloodDrive, { foreignKey: 'facilityId', as: 'drives', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
BloodDrive.belongsTo(Facility, { foreignKey: 'facilityId', as: 'facility' });

// Labs can operate independently — null the facility link if facility is removed
Facility.hasMany(Lab, { foreignKey: 'facilityId', as: 'labs', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
Lab.belongsTo(Facility, { foreignKey: 'facilityId', as: 'facility' });

// FAMILY REQUESTERS - REQUESTS  (SET NULL — request survives)
FamilyRequester.hasMany(BloodRequest, { foreignKey: 'familyRequesterId', as: 'requests', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
BloodRequest.belongsTo(FamilyRequester, { foreignKey: 'familyRequesterId', as: 'familyRequester' });

//REQUESTS - MATCHES / RESPONSES / APPOINTMENTS / REPORTS
BloodRequest.hasMany(RequestMatch, { foreignKey: 'requestId', as: 'matches', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
RequestMatch.belongsTo(BloodRequest,  { foreignKey: 'requestId', as: 'request' });

DonorProfile.hasMany(RequestMatch, { foreignKey: 'donorId', as: 'matches', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
RequestMatch.belongsTo(DonorProfile,  { foreignKey: 'donorId', as: 'donor' });

BloodRequest.hasMany(Response, { foreignKey: 'requestId', as: 'responses', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Response.belongsTo(BloodRequest, { foreignKey: 'requestId', as: 'request' });

DonorProfile.hasMany(Response, { foreignKey: 'donorId', as: 'responses', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Response.belongsTo(DonorProfile, { foreignKey: 'donorId', as: 'donor' });

// Appointment survives if request is deleted (walk-in or drive-based donation)
BloodRequest.hasMany(Appointment, { foreignKey: 'requestId', as: 'appointments', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
Appointment.belongsTo(BloodRequest, { foreignKey: 'requestId', as: 'request' });

// Appointments are scheduling records — block donor hard-delete
DonorProfile.hasMany(Appointment, { foreignKey: 'donorId', as: 'appointments', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Appointment.belongsTo(DonorProfile, { foreignKey: 'donorId', as: 'donor' });

// NEW — Appointment - Facility was missing
Facility.hasMany(Appointment, { foreignKey: 'facilityId', as: 'appointments', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Appointment.belongsTo(Facility,  { foreignKey: 'facilityId', as: 'facility' });

// Fraud report survives request deletion (audit record)
BloodRequest.hasOne(Report, { foreignKey: 'requestId', as: 'report', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
Report.belongsTo(BloodRequest, { foreignKey: 'requestId', as: 'request' });

//NEW — Reporter - User was missing (RESTRICT — audit trail)
User.hasMany(Report, { foreignKey: 'reportedByUserId', as: 'reportsMade', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Report.belongsTo(User, { foreignKey: 'reportedByUserId', as: 'reporter' });

//DONATIONS  (medical record — RESTRICT all the way)
DonorProfile.hasMany(Donation, { foreignKey: 'donorId', as: 'donations', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Donation.belongsTo(DonorProfile, { foreignKey: 'donorId', as: 'donor' });

// Donation survives appointment cleanup
Appointment.hasOne(Donation, { foreignKey: 'appointmentId', as: 'donation', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
Donation.belongsTo(Appointment,  { foreignKey: 'appointmentId', as: 'appointment' });

Facility.hasMany(Donation, { foreignKey: 'facilityId', as: 'donations', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Donation.belongsTo(Facility, { foreignKey: 'facilityId', as: 'facility' });

//DRIVES  (transient — CASCADE is fine)
BloodDrive.hasMany(DriveSlot, { foreignKey: 'driveId', as: 'slots', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
DriveSlot.belongsTo(BloodDrive,  { foreignKey: 'driveId', as: 'drive' });

DriveSlot.hasMany(DriveRegistration, { foreignKey: 'slotId', as: 'registrations', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
DriveRegistration.belongsTo(DriveSlot, { foreignKey: 'slotId', as: 'slot' });

DonorProfile.hasMany(DriveRegistration,    { foreignKey: 'donorId', as: 'driveRegistrations', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
DriveRegistration.belongsTo(DonorProfile,  { foreignKey: 'donorId', as: 'donor' });

// NOTIFICATIONS  (transient — CASCADE)

User.hasMany(Notification,    { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Notification.belongsTo(User,  { foreignKey: 'userId', as: 'user' });

//ACTIVITY LOG  (audit trail — SET NULL, survives user deletion)
User.hasMany(ActivityLog,    { foreignKey: 'userId', as: 'activityLogs', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
ActivityLog.belongsTo(User,  { foreignKey: 'userId', as: 'user' });

//QR / LAB ANTI-FRAUD EXTENSION  (medical + audit — RESTRICT everywhere)
Donation.hasOne(BloodBag,     { foreignKey: 'donationId', as: 'bloodBag', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
BloodBag.belongsTo(Donation,  { foreignKey: 'donationId', as: 'donation' });

Facility.hasMany(BloodBag,    { foreignKey: 'facilityId', as: 'bloodBags', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
BloodBag.belongsTo(Facility,  { foreignKey: 'facilityId', as: 'facility' });

BloodBag.hasMany(LabScan,    { foreignKey: 'bagId', as: 'scans', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
LabScan.belongsTo(BloodBag,  { foreignKey: 'bagId', as: 'bag' });

Lab.hasMany(LabScan,    { foreignKey: 'labId', as: 'scans', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
LabScan.belongsTo(Lab,  { foreignKey: 'labId', as: 'lab' });

LabScan.hasOne(LabResult,{ foreignKey: 'scanId', as: 'result', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
LabResult.belongsTo(LabScan,{ foreignKey: 'scanId', as: 'scan' });

BloodBag.hasMany(ChainOfCustody,{ foreignKey: 'bagId', as: 'custodyLog', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
ChainOfCustody.belongsTo(BloodBag,{ foreignKey: 'bagId', as: 'bag' });

//exports
const db = {
  sequelize,
  User,
  DonorProfile,
  BloodGroup,
  CompatibilityRule,
  Facility,
  FacilityStaff,
  FamilyRequester,
  Admin,
  BloodRequest,
  RequestMatch,
  Response,
  Appointment,
  Donation,
  BloodDrive,
  DriveSlot,
  DriveRegistration,
  Notification,
  Report,
  ActivityLog,
  Lab,
  BloodBag,
  LabScan,
  LabResult,
  ChainOfCustody,
};

export default db;
export {
  sequelize,
  User,
  DonorProfile,
  BloodGroup,
  CompatibilityRule,
  Facility,
  FacilityStaff,
  FamilyRequester,
  Admin,
  BloodRequest,
  RequestMatch,
  Response,
  Appointment,
  Donation,
  BloodDrive,
  DriveSlot,
  DriveRegistration,
  Notification,
  Report,
  ActivityLog,
  Lab,
  BloodBag,
  LabScan,
  LabResult,
  ChainOfCustody,
};