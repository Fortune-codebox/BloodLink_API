import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Donation extends Model {}

Donation.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
     donorId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "donor_profiles", key: "id"},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    appointmentId: { 
        type: DataTypes.UUID, 
        allowNull: true, 
        unique: true,
        references: {model: 'appointments', key: 'id'},
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: { model: 'facilities', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
    },
    donatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    outcome: {
      type: DataTypes.ENUM('completed', 'deferred', 'failed'),
      defaultValue: 'completed',
      allowNull: false,
    },
    deferralReason: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: 'Donation', tableName: 'donations' }
);

export default Donation;