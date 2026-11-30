import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class DonorProfile extends Model {}

DonorProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    bloodGroupId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'blood_groups', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    bloodGroupVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    bloodGroupVerifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    sex: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
    },

    // Human-readable address / city / area — for display only
    location: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    // Machine-readable coordinates — used by the matching engine
    lat: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
    },
    lng: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
    },

    radiusKm: {
      type: DataTypes.INTEGER,
      defaultValue: 15,
      allowNull: false,
    },
    available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },
    nextEligibleDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'deferred', 'suspended'),
      defaultValue: 'active',
      allowNull: false,
    },
    totalDonations: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'DonorProfile',
    tableName: 'donor_profiles',
    indexes: [
      { fields: ['lat'] },
      { fields: ['lng'] },
      { fields: ['available', 'status', 'nextEligibleDate'] },
    ],
  }
);

export default DonorProfile;