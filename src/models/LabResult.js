import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class LabResult extends Model {}

LabResult.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    scanId: { 
        type: DataTypes.UUID, 
        allowNull: false, 
        unique: true,
        references: {model: 'lab_scans', key: 'id'},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    hiv: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false 
    },
    hepb: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false 
    },
    hepc: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false 
    },
    syphilis: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false 
    },
    malaria: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false 
    },
    bloodGroup: {
      type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
      allowNull: false,
    },
    overall: { type: DataTypes.ENUM('PASS', 'FAIL'), allowNull: false },
  },
  { sequelize, modelName: 'LabResult', tableName: 'lab_results' }
);

export default LabResult;