const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');

// Get all students
router.get('/students', verifyToken, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [students] = await connection.query(
      'SELECT id, name, email, roll_number FROM students ORDER BY name'
    );

    connection.release();

    res.json({ students });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all subjects
router.get('/subjects', verifyToken, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [subjects] = await connection.query(
      'SELECT id, name FROM subjects ORDER BY name'
    );

    connection.release();

    res.json({ subjects });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload marks
router.post('/upload', verifyToken, async (req, res) => {
  const { student_id, subject_id, marks, assessment_type, remarks } = req.body;

  // Validation
  if (!student_id || !subject_id || marks === undefined || !assessment_type) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  if (marks < 0 || marks > 100) {
    return res.status(400).json({ message: 'Marks must be between 0 and 100' });
  }

  try {
    const connection = await req.pool.getConnection();

    // Check if student exists
    const [students] = await connection.query(
      'SELECT id FROM students WHERE id = ?',
      [student_id]
    );

    if (students.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if subject exists
    const [subjects] = await connection.query(
      'SELECT id FROM subjects WHERE id = ?',
      [subject_id]
    );

    if (subjects.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Insert marks
    await connection.query(
      `INSERT INTO marks (student_id, teacher_id, subject_id, marks, assessment_type, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [student_id, req.userId, subject_id, marks, assessment_type, remarks || null]
    );

    connection.release();

    res.json({ message: 'Marks uploaded successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get marks uploaded by teacher
router.get('/my-uploads', verifyToken, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [marks] = await connection.query(
      `SELECT m.*, s.name as student_name, s.roll_number, sb.name as subject_name
       FROM marks m
       JOIN students s ON m.student_id = s.id
       JOIN subjects sb ON m.subject_id = sb.id
       WHERE m.teacher_id = ?
       ORDER BY m.created_at DESC`,
      [req.userId]
    );

    connection.release();

    res.json({ marks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a mark record
router.delete('/:markId', verifyToken, async (req, res) => {
  const { markId } = req.params;

  try {
    const connection = await req.pool.getConnection();

    // Check if mark exists and belongs to this teacher
    const [marks] = await connection.query(
      'SELECT id FROM marks WHERE id = ? AND teacher_id = ?',
      [markId, req.userId]
    );

    if (marks.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Mark not found or unauthorized' });
    }

    // Delete the mark
    await connection.query(
      'DELETE FROM marks WHERE id = ?',
      [markId]
    );

    connection.release();

    res.json({ message: 'Mark deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
