const { Op } = require('sequelize');
const Student = require('../models/Student');
const User = require('../models/User');
const Batch = require('../models/Batch');
const { sequelize } = require('../config/db');

exports.getAllStudents = async (req, res) => {
  try {
    const { course, batch, search } = req.query;
    let where = {};
    if (course) where.courseId = course;
    if (batch) where.batchId = batch;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { enrollmentNo: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    const students = await Student.findAll({
      where,
      include: ['course', 'batch'],
      order: [['createdAt', 'DESC']]
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: ['course', 'batch']
    });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStudent = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { name, email, phone, parentName, parentEmail, parentPhone, course, batch, fees, password, ...rest } = req.body;
    
    // Generate enrollment number
    const count = await Student.count();
    const enrollmentNo = `DSE${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;
    
    // Calculate pending amount
    const totalFees = fees?.totalFees || 0;
    const paidAmount = fees?.paidAmount || 0;
    
    const student = await Student.create({
      enrollmentNo, name, email, phone, parentName, parentEmail, parentPhone, 
      courseId: course, 
      batchId: batch,
      fees: { totalFees, paidAmount, pendingAmount: totalFees - paidAmount, installments: fees?.installments || [] },
      ...rest
    }, { transaction: t });
    
    // Create user account
    const userPassword = password || `DSE@${phone?.slice(-4) || '1234'}`;
    await User.create({ 
      name, email, password: userPassword, role: 'student', phone, parentEmail, 
      studentId: student.id 
    }, { transaction: t });
    
    await t.commit();
    res.status(201).json({ student, password: userPassword });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { fees, batch, course, ...rest } = req.body;
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    
    let updatedFees = student.fees;
    if (fees) {
      updatedFees = { ...student.fees, ...fees, pendingAmount: fees.totalFees - fees.paidAmount };
    }
    
    await student.update({ 
      ...rest, 
      batchId: batch || student.batchId,
      courseId: course || student.courseId,
      fees: updatedFees 
    });
    
    const updated = await Student.findByPk(req.params.id, { include: ['course', 'batch'] });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    
    await User.destroy({ where: { email: student.email }, transaction: t });
    await student.destroy({ transaction: t });
    
    await t.commit();
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: err.message });
  }
};

exports.updateFees = async (req, res) => {
  try {
    const { installmentId, status, paidDate, amount } = req.body;
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    
    let fees = { ...student.fees };
    if (installmentId && fees.installments) {
      fees.installments = fees.installments.map(inst => {
        if (inst.id === installmentId || inst._id === installmentId) {
          return { ...inst, status, paidDate };
        }
        return inst;
      });
    }
    
    if (amount) {
      fees.paidAmount = (Number(fees.paidAmount) || 0) + Number(amount);
      fees.pendingAmount = (Number(fees.totalFees) || 0) - fees.paidAmount;
    }
    
    await student.update({ fees });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await Student.count();
    const active = await Student.count({ where: { isActive: true } });
    
    // For aggregate sums in Sequelize
    const stats = await Student.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.json('fees.totalFees')), 'totalFees'],
        [sequelize.fn('SUM', sequelize.json('fees.paidAmount')), 'paidAmount'],
        [sequelize.fn('SUM', sequelize.json('fees.pendingAmount')), 'pendingAmount'],
      ],
      raw: true
    });

    res.json({ total, active, feeStats: stats[0] || {} });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
