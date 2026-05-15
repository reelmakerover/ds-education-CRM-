const express = require('express');
const router = express.Router();
const { getAllCourses, createCourse, updateCourse, deleteCourse, getAllSubjects, createSubject, deleteSubject } = require('../controllers/courseController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllCourses);
router.post('/', protect, adminOnly, createCourse);
router.put('/:id', protect, adminOnly, updateCourse);
router.delete('/:id', protect, adminOnly, deleteCourse);
router.get('/subjects', getAllSubjects);
router.post('/subjects', protect, adminOnly, createSubject);
router.delete('/subjects/:id', protect, adminOnly, deleteSubject);

module.exports = router;
