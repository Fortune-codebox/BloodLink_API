import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Admin extends Model {}

Admin.init(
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
    permissions: { 
        type: DataTypes.JSON, 
        allowNull: true 
    },
  },
  { 
    sequelize, 
    modelName: 'Admin', 
    tableName: 'admins' 
   }
);

export default Admin;