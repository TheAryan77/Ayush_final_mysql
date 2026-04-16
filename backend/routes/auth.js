const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult, body } = require('express-validator');

// Student Login Route
router.post(
  '/login',
  [
    body('email').optional().isEmail().normalizeEmail(),
    body('roll_number').optional(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, roll_number, password } = req.body;

    // At least one of email or roll_number should be provided
    if (!email && !roll_number) {
      return res.status(400).json({ message: 'Email or roll number is required' });
    }

    try {
      const connection = await req.pool.getConnection();
      
      // Find student by email or roll_number
      let query = 'SELECT * FROM students WHERE ';
      let params = [];

      if (email && roll_number) {
        query += '(email = ? OR roll_number = ?)';
        params = [email, roll_number];
      } else if (email) {
        query += 'email = ?';
        params = [email];
      } else {
        query += 'roll_number = ?';
        params = [roll_number];
      }

      const [students] = await connection.query(query, params);

      connection.release();

      if (students.length === 0) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const student = students[0];

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, student.password);

      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: student.id, email: student.email, role: 'student' },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        student: {
          id: student.id,
          name: student.name,
          email: student.email,
          rollNumber: student.roll_number
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Teacher Login Route
router.post(
  '/teacher-login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const connection = await req.pool.getConnection();
      
      // Find teacher by email
      const [teachers] = await connection.query(
        'SELECT * FROM teachers WHERE email = ?',
        [email]
      );

      connection.release();

      if (teachers.length === 0) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const teacher = teachers[0];

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, teacher.password);

      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: teacher.id, email: teacher.email, role: 'teacher' },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        teacher: {
          id: teacher.id,
          name: teacher.name,
          email: teacher.email
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
