import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Facility extends Model {}

Facility.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    name: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    licenceNumber: { 
        type: DataTypes.STRING, 
        allowNull: false, 
        unique: true 
    },
    officialContact: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    address: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    location: { 
        type: DataTypes.JSON, 
        allowNull: true 
    },
    lat: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
    },
    lng: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('hospital', 'blood_bank', 'maternity', 'sickle_cell_clinic', 'other'),
      allowNull: false,
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected', 'suspended'),
      defaultValue: 'pending',
      allowNull: false,
    },
    verifiedAt: { 
        type: DataTypes.DATE, 
        allowNull: true 
    },
  },
  { 
    sequelize, 
    modelName: 'Facility', 
    tableName: 'facilities',
     indexes: [
      { fields: ['lat'] },
      { fields: ['lng'] },
      { fields: ['verificationStatus'] },
    ]
  }
);

export default Facility;