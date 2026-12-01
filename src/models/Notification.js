import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Notification extends Model {}

Notification.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    userId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'users', key: "id"},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    channel: { type: DataTypes.ENUM('push', 'sms', 'email'), allowNull: false },
    type: {
      type: DataTypes.ENUM('request_alert', 'reminder', 'drive', 'system'),
      allowNull: false,
    },
    payload: { type: DataTypes.JSON, allowNull: true },
    sentAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    readAt: { type: DataTypes.DATE, allowNull: true },
  },
  { 
    sequelize, 
    modelName: 'Notification', 
    tableName: 'notifications' 
  }
);

export default Notification;