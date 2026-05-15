const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const BugReport = sequelize.define('BugReport', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  source: {
    type: DataTypes.ENUM('frontend', 'backend', 'user'),
    defaultValue: 'user',
  },
  status: {
    type: DataTypes.ENUM('open', 'in-progress', 'resolved'),
    defaultValue: 'open',
  },
  solution: {
    type: DataTypes.TEXT,
  },
}, {
  timestamps: true,
});

module.exports = BugReport;
