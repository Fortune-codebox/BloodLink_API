import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class BloodDrive extends Model {}

BloodDrive.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "facilities", key: "id"},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    title: { 
        type: DataTypes.STRING, 
        allowNull: false
    },
    location: { 
        type: DataTypes.JSON, 
        allowNull: true
    },
    startsAt: { 
        type: DataTypes.DATE, 
        allowNull: false
    },
    endsAt: { 
        type: DataTypes.DATE, 
        allowNull: false
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
      defaultValue: 'scheduled',
      allowNull: false,
    },
  },
  { 
    sequelize,
    modelName: 'BloodDrive',
    tableName: 'blood_drives'
  }
);

export default BloodDrive;