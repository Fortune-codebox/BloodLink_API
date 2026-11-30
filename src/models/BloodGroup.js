import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class BloodGroup extends Model {}

BloodGroup.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    code: {
      type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
      allowNull: false,
      unique: true,
    },
  },
  { 
    sequelize, 
    modelName: 'BloodGroup', 
    tableName: 'blood_groups' 
  }
);

export default BloodGroup;