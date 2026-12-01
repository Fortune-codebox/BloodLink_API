import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class DriveRegistration extends Model {}

DriveRegistration.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    slotId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'drive_slots', key: 'id'},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    donorId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'donor_profiles', key: 'id'},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    status: {
      type: DataTypes.ENUM('registered', 'attended', 'no_show', 'cancelled'),
      defaultValue: 'registered',
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'DriveRegistration',
    tableName: 'drive_registrations',
    indexes: [{ unique: true, fields: ['slotId', 'donorId'] }],
  }
);

export default DriveRegistration;