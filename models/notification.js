'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    static associate(models) {
      Notification.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    }
  }
  Notification.init({
    userId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(50), allowNull: false },
    message: { type: DataTypes.STRING(255), allowNull: false },
    read: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, {
    timestamps: false,
    sequelize,
    modelName: 'Notification',
    tableName: 'notifications'
  });
  return Notification;
};