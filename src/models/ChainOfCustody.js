import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class ChainOfCustody extends Model {}

ChainOfCustody.init(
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
        onUpdate: 'CASCADE',
    },
    actorRole: { type: DataTypes.STRING, allowNull: false }, // donor, facility_staff, lab, admin
    actorId: { type: DataTypes.UUID, allowNull: true },
    event: {
      type: DataTypes.ENUM('ASSIGNED', 'SCANNED', 'MOVED', 'RELEASED', 'REJECTED'),
      allowNull: false,
    },
    at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, modelName: 'ChainOfCustody', tableName: 'chain_of_custody' }
);

export default ChainOfCustody;