import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class FacilityStaff extends Model {}

FacilityStaff.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    userId: { 
        type: DataTypes.UUID, 
        allowNull: false, 
        unique: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: { model: 'facilities', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    position: { 
        type: DataTypes.STRING, 
        allowNull: true 
    },
  },
  { 
    sequelize, 
    modelName: 'FacilityStaff', 
    tableName: 'facility_staff' 
   }
);

export default FacilityStaff;