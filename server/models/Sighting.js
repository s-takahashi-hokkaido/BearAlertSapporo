const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Sighting = sequelize.define('Sighting', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
      validate: {
        min: -90,
        max: 90
      }
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
      validate: {
        min: -180,
        max: 180
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    bearCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        min: 1
      }
    },
    hasCubs: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    behavior: {
      type: DataTypes.ENUM('calm', 'feeding', 'aggressive', 'fleeing', 'unknown'),
      defaultValue: 'unknown'
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'false_report'),
      defaultValue: 'pending'
    },
    trustScore: {
      type: DataTypes.INTEGER,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      },
      comment: 'Trust score based on multiple factors (0-100)'
    },
    confirmedBy: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: 'Number of users who confirmed this sighting'
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Human-readable location (e.g., "南区藤野")'
    },
    warningLevel: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
      comment: '注意/警戒/危険'
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['latitude', 'longitude']
      },
      {
        fields: ['createdAt']
      },
      {
        fields: ['warningLevel']
      }
    ]
  });

  return Sighting;
};

