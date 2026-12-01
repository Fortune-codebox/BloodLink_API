import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class BloodRequest extends Model {}

BloodRequest.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'facilities', key: 'id'},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    familyRequesterId: { 
        type: DataTypes.UUID, 
        allowNull: true,
        references: {model: "family_requesters", key: 'id'},
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    },
    bloodGroupId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: 'blood_groups', key: 'id'},
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    unitsNeeded: { 
        type: DataTypes.INTEGER, 
        allowNull: false, 
        validate: { min: 1 } 
    },
    unitsReceived: { 
        type: DataTypes.INTEGER, 
        defaultValue: 0, 
        allowNull: false 
    },
    urgency: { 
        type: DataTypes.ENUM('routine', 'urgent', 'critical'), 
        allowNull: false 
    },
    deadline: { 
        type: DataTypes.DATE, 
        allowNull: true 
    },
    patientReference: { 
        type: DataTypes.STRING, 
        allowNull: true 
    }, // no PII
    status: {
      type: DataTypes.ENUM('pending_confirmation', 'open', 'fulfilled', 'expired', 'cancelled'),
      defaultValue: 'open',
      allowNull: false,
    },
    confirmedByFacility: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true 
    },
  },
  { 
    sequelize, 
    modelName: 'BloodRequest', 
    tableName: 'blood_requests' 
   }
);

export default BloodRequest;