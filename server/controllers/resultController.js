const Result = require('../models/Result');
const Student = require('../models/Student');

exports.getResults = async (req, res) => {
  try {
    const { exam, student, course } = req.query;
    let where = {};
    if (exam) where.examId = exam;
    if (student) where.studentId = student;
    if (course) where.courseId = course;

    // Students can only see their own
    if (req.user.role === 'student') {
      const s = await Student.findOne({ where: { email: req.user.email } });
      where.studentId = s?.id;
    }

    const results = await Result.findAll({
      where,
      include: [
        { association: 'student', attributes: ['name', 'enrollmentNo', 'photo'] },
        { association: 'exam', attributes: ['title', 'duration'] },
        { association: 'course', attributes: ['name'] },
        { association: 'subject', attributes: ['name'] }
      ],
      order: [['submittedAt', 'DESC']]
    });
    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getResult = async (req, res) => {
  try {
    const result = await Result.findByPk(req.params.id, {
      include: [
        { association: 'student', include: ['course', 'batch'] },
        { association: 'exam' },
        { association: 'course' },
        { association: 'subject' }
      ]
    });
    if (!result) return res.status(404).json({ message: 'Result not found' });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const { exam, course } = req.query;
    let where = {};
    if (exam) where.examId = exam;
    if (course) where.courseId = course;

    const results = await Result.findAll({
      where,
      include: [
        { association: 'student', attributes: ['name', 'enrollmentNo', 'photo'] },
        { association: 'exam', attributes: ['title'] }
      ],
      order: [['marksObtained', 'DESC'], ['percentage', 'DESC']],
      limit: 50
    });

    const leaderboard = results.map((r, i) => ({ ...r.toJSON(), rank: i + 1 }));
    res.json(leaderboard);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
