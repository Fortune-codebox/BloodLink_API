import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class DriveSlot extends Model {}

DriveSlot.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    driveId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'blood_drives', key: "id"},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    startsAt: { 
        type: DataTypes.DATE, 
        allowNull: false 
    },
    endsAt: { 
        type: DataTypes.DATE, 
        allowNull: false 
    },
    capacity: { 
        type: DataTypes.INTEGER, 
        defaultValue: 1, 
        allowNull: false 
    },
  },
  { 
    sequelize, 
    modelName: 'DriveSlot', 
    tableName: 'drive_slots' 
  }
);

export default DriveSlot;