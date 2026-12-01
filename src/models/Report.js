import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Report extends Model {}

Report.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    requestId: { 
        type: DataTypes.UUID, 
        allowNull: true,
        references: {model: 'blood_requests', key: 'id'},
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    },
    reportedByUserId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'users', key: 'id'},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    reason: { type: DataTypes.STRING, allowNull: false }, // e.g. "asked for money"
    details: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('open', 'reviewing', 'resolved', 'dismissed'),
      defaultValue: 'open',
      allowNull: false,
    },
  },
  { sequelize, modelName: 'Report', tableName: 'reports' }
);

export default Report;