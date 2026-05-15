const express = require('express');
const router = express.Router();
const BugReport = require('../models/BugReport');
const { protect, superadminOnly } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/bugs
// @desc    Report a new bug (accessible by any logged in user)
router.post('/', async (req, res) => {
  try {
    const { title, description, source } = req.body;
    const bug = await BugReport.create({
      title,
      description,
      source: source || 'user',
      reportedById: req.user.id
    });
    res.status(201).json({ message: 'Bug reported successfully', bug });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// The following routes are for superadmin only
router.use(superadminOnly);

// @route   GET /api/bugs
// @desc    Get all bug reports
router.get('/', async (req, res) => {
  try {
    const bugs = await BugReport.findAll({
      include: [{ association: 'reportedBy', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(bugs);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bugs/:id
// @desc    Update a bug report (status, solution)
router.put('/:id', async (req, res) => {
  try {
    const { status, solution } = req.body;
    const bug = await BugReport.findByPk(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    await bug.update({
      status: status || bug.status,
      solution: solution !== undefined ? solution : bug.solution
    });

    res.json({ message: 'Bug updated', bug });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/bugs/:id
// @desc    Delete a bug report
router.delete('/:id', async (req, res) => {
  try {
    const bug = await BugReport.findByPk(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    await bug.destroy();
    res.json({ message: 'Bug deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
