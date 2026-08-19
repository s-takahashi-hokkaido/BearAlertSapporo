const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const WatchLocation = sequelize.define('WatchLocation', {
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
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Location name (e.g., "自宅", "学校", "職場")'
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
    address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    radius: {
      type: DataTypes.INTEGER,
      defaultValue: 1000,
      comment: 'Alert radius in meters'
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    alertEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['userId']
      },
      {
        fields: ['latitude', 'longitude']
      }
    ]
  });

  return WatchLocation;
};

