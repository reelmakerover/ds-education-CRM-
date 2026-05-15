const express = require('express');
const router = express.Router();
const { getResults, getResult, getLeaderboard } = require('../controllers/resultController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getResults);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/:id', protect, getResult);

module.exports = router;
