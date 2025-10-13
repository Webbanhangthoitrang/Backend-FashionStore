const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const moment = require('moment');

class Helpers {
  // Password utilities
  static async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  // JWT utilities
  static generateAccessToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
  }

  static generateRefreshToken(payload) {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
    });
  }

  static verifyToken(token, secret = process.env.JWT_SECRET) {
    return jwt.verify(token, secret);
  }

  // String utilities
  static generateSKU(productName, size, color) {
    // Build a short name code from the product name (first letters of up to 3 words)
    const nameCode = (productName || 'PRD')
      .split(' ')
      .map(word => (word && word[0]) ? word.charAt(0).toUpperCase() : 'X')
      .join('')
      .substring(0, 3)
      .padEnd(3, 'X');

    // Normalize size and color codes
    const sizeCode = (size || 'ONE').toString().toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0,3);
    const colorCode = (color || 'DEF').toString().normalize('NFKD').replace(/[^\w\s.-_]/g, '').split(' ').map(s => s.charAt(0).toUpperCase()).join('').substring(0,3) || 'DEF';

    // Timestamp short
    const timeCode = moment().format('YYMMDDHHmm').toString();

    return `${nameCode}-${sizeCode}-${colorCode}-${timeCode}`;
  }

  static generateRandomString(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  static formatPrice(value) {
    if (value == null) return '0';
    return Number(value).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  static formatDate(date, fmt = 'YYYY-MM-DD HH:mm:ss') {
    return moment(date).format(fmt);
  }
}

module.exports = Helpers;