import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Appointment extends Model {}

Appointment.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    requestId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "blood_requests", key: "id"},
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    },
    donorId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "donor_profiles", key: "id"},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: { model: 'facilities', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
    },
    scheduledFor: { 
        type: DataTypes.DATE, 
        allowNull: false 
    },
    status: {
      type: DataTypes.ENUM('booked', 'confirmed', 'completed', 'no_show', 'cancelled'),
      defaultValue: 'booked',
      allowNull: false,
    },
  },
  { 
    sequelize, 
    modelName: 'Appointment', 
    tableName: 'appointments' 
  }
);

export default Appointment;