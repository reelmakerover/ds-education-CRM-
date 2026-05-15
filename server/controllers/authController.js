const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '365d' });

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    let studentData = null;
    if (user.role === 'student') {
      studentData = await Student.findOne({ 
        where: { email }, 
        include: ['course', 'batch'] 
      });
    }
    
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id),
      student: studentData,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    let studentData = null;
    if (user && user.role === 'student') {
      studentData = await Student.findOne({ 
        where: { email: user.email }, 
        include: ['course', 'batch'] 
      });
    }
    res.json({ user, student: studentData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'User already exists' });
    
    const user = await User.create({ name, email, password, role: 'admin' });
    res.status(201).json({ message: 'Admin created', user: { id: user.id, name, email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
