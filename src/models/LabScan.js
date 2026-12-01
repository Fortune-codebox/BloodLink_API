import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class LabScan extends Model {}

LabScan.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    bagId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'blood_bags', key: 'id'},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    labId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'labs', key: 'id'},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    scannedQr: { type: DataTypes.STRING, allowNull: false },
    scannedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    qrValid: { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
  },
  { 
    sequelize, 
    modelName: 'LabScan', 
    tableName: 'lab_scans' 
}
);

export default LabScan;