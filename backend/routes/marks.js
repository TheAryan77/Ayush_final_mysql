const express = require('express');
const router = express.Router();
const { verifyToken, verifyStudent } = require('../middleware/auth');

// Get all marks for a student
router.get('/my-marks', verifyToken, verifyStudent, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [marks] = await connection.query(
      `SELECT m.*, s.name as subject_name, t.name as teacher_name 
       FROM marks m
       JOIN subjects s ON m.subject_id = s.id
       JOIN teachers t ON m.teacher_id = t.id
       WHERE m.student_id = ?
       ORDER BY m.created_at DESC`,
      [req.userId]
    );

    connection.release();

    res.json({
      marks,
      message: 'Marks retrieved successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get marks by subject
router.get('/subject/:subjectId', verifyToken, verifyStudent, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [marks] = await connection.query(
      `SELECT m.*, s.name as subject_name, t.name as teacher_name 
       FROM marks m
       JOIN subjects s ON m.subject_id = s.id
       JOIN teachers t ON m.teacher_id = t.id
       WHERE m.student_id = ? AND m.subject_id = ?
       ORDER BY m.created_at DESC`,
      [req.userId, req.params.subjectId]
    );

    connection.release();

    res.json({ marks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get summary of all marks
router.get('/summary', verifyToken, verifyStudent, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [summary] = await connection.query(
      `SELECT s.name as subject_name, 
              AVG(m.marks) as average_marks,
              MAX(m.marks) as highest_marks,
              MIN(m.marks) as lowest_marks,
              COUNT(m.id) as total_assessments
       FROM marks m
       JOIN subjects s ON m.subject_id = s.id
       WHERE m.student_id = ?
       GROUP BY m.subject_id, s.name
       ORDER BY s.name`,
      [req.userId]
    );

    connection.release();

    res.json({
      summary,
      message: 'Summary retrieved successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
