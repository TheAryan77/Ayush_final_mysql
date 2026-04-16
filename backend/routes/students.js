const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { verifyToken } = require('../middleware/auth');

// Generate random password
const generatePassword = () => {
  return Math.random().toString(36).slice(2, 10);
};

// Create a new student (Teachers can create students)
router.post('/create', verifyToken, async (req, res) => {
  const { name, email, roll_number } = req.body;

  // Validation
  if (!name || !email || !roll_number) {
    return res.status(400).json({ message: 'Name, email, and roll number are required' });
  }

  try {
    const connection = await req.pool.getConnection();

    // Check if email already exists
    const [emailCheck] = await connection.query(
      'SELECT id FROM students WHERE email = ?',
      [email]
    );

    if (emailCheck.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Check if roll number already exists
    const [rollCheck] = await connection.query(
      'SELECT id FROM students WHERE roll_number = ?',
      [roll_number]
    );

    if (rollCheck.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'Roll number already exists' });
    }

    // Generate password
    const password = generatePassword();
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert student
    await connection.query(
      'INSERT INTO students (name, email, password, roll_number) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, roll_number]
    );

    connection.release();

    res.json({
      message: 'Student created successfully',
      credentials: {
        name,
        email,
        roll_number,
        password: password, // Return plain password only once
        login_tip: 'Student can login with either email or roll_number'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all students
router.get('/list', verifyToken, async (req, res) => {
  try {
    const connection = await req.pool.getConnection();

    const [students] = await connection.query(
      'SELECT id, name, email, roll_number, created_at FROM students ORDER BY name'
    );

    connection.release();

    res.json({ students });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a student
router.delete('/:studentId', verifyToken, async (req, res) => {
  const { studentId } = req.params;

  try {
    const connection = await req.pool.getConnection();

    // Check if student exists
    const [student] = await connection.query(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );

    if (student.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Student not found' });
    }

    // Delete the student
    await connection.query(
      'DELETE FROM students WHERE id = ?',
      [studentId]
    );

    connection.release();

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
