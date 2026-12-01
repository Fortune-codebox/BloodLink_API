import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class BloodBag extends Model {}

BloodBag.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    donationId: { 
        type: DataTypes.UUID, 
        allowNull: false, 
        unique: true,
        references: {model: "donations", key: "id"},
        onDelete: "RESTRICT",
        onUpdate: "CASCADE"
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "facilities", key: "id"},
        onDelete: "RESTRICT",
        onUpdate: "CASCADE"

    },
    qrCode: { type: DataTypes.STRING, allowNull: false, unique: true },
    state: {
      type: DataTypes.ENUM(
        'COLLECTED',
        'QUARANTINED',
        'SCREENING',
        'RELEASED',
        'REJECTED',
        'FLAGGED'
      ),
      defaultValue: 'COLLECTED',
      allowNull: false,
    },
    collectedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, modelName: 'BloodBag', tableName: 'blood_bags' }
);

export default BloodBag;