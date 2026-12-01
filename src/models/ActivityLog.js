import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class ActivityLog extends Model {}

ActivityLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false, // e.g. 'request.created', 'bag.released', 'facility.verified'
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: true, // e.g. 'BloodRequest', 'BloodBag'
    },
    entityId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true, // { before: {...}, after: {...}, reason: '...' }
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'ActivityLog',
    tableName: 'activity_logs',
    indexes: [
      { fields: ['userId'] },
      { fields: ['entityType', 'entityId'] },
      { fields: ['action'] },
      { fields: ['createdAt'] },
    ],
  }
);

export default ActivityLog;