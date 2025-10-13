'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Address extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Address belongs to User
      Address.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });

      // Address has many Orders
      Address.hasMany(models.Order, {
        foreignKey: 'addressId',
        as: 'orders'
      });
    }
  }
  Address.init({
    userId: DataTypes.INTEGER,
    fullName: DataTypes.STRING,
    phone: DataTypes.STRING,
    addressLine: DataTypes.STRING,
    city: DataTypes.STRING,
    province: DataTypes.STRING,
    postalCode: DataTypes.STRING,
    country: DataTypes.STRING
  }, {
    timestamps: false,
    sequelize,
    modelName: 'Address',
    tableName: 'addresses',
  });
  return Address;
};