const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const settings = await Settings.findAll();
    const map = {};
    settings.forEach(s => { map[s.key] = s.value; });
    res.json(map);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/public', async (req, res) => {
  try {
    const settings = await Settings.findAll({ where: { category: 'general' } });
    const map = {};
    settings.forEach(s => { map[s.key] = s.value; });
    res.json(map);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { key, value } = req.body;
    // upsert in Sequelize returns [instance, created]
    const [setting] = await Settings.upsert({ key, value });
    res.json(setting);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
