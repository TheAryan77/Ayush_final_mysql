const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupDatabase() {
  try {
    // Create initial connection without database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });

    console.log('Connected to MySQL');

    // Create database
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log('Database created');

    // Select database
    await connection.query(`USE ${process.env.DB_NAME}`);

    // Create tables
    await connection.query(`
      CREATE TABLE IF NOT EXISTS teachers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Teachers table created');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        roll_number VARCHAR(50) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Students table created');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Subjects table created');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS marks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        teacher_id INT NOT NULL,
        subject_id INT NOT NULL,
        marks DECIMAL(5, 2) NOT NULL,
        assessment_type VARCHAR(50) NOT NULL,
        remarks TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
      )
    `);
    console.log('Marks table created');

    // Insert sample data
    const hashedTeacherPassword = await bcrypt.hash('teacher123', 10);
    const hashedStudentPassword = await bcrypt.hash('student123', 10);

    // Check if teacher exists before inserting
    const [teachers] = await connection.query(
      'SELECT * FROM teachers WHERE email = ?',
      ['teacher@school.com']
    );

    if (teachers.length === 0) {
      await connection.query(
        'INSERT INTO teachers (name, email, password) VALUES (?, ?, ?)',
        ['John Doe', 'teacher@school.com', hashedTeacherPassword]
      );
      console.log('Teacher inserted');
    }

    // Check if student exists before inserting
    const [students] = await connection.query(
      'SELECT * FROM students WHERE email = ?',
      ['student@school.com']
    );

    if (students.length === 0) {
      await connection.query(
        'INSERT INTO students (name, email, password, roll_number) VALUES (?, ?, ?, ?)',
        ['Alice Smith', 'student@school.com', hashedStudentPassword, 'STU001']
      );
      console.log('Student inserted');
    }

    // Insert subjects
    const [mathSubject] = await connection.query(
      'SELECT * FROM subjects WHERE name = ?',
      ['Mathematics']
    );

    if (mathSubject.length === 0) {
      await connection.query(
        'INSERT INTO subjects (name, description) VALUES (?, ?)',
        ['Mathematics', 'Mathematics coursework']
      );
      await connection.query(
        'INSERT INTO subjects (name, description) VALUES (?, ?)',
        ['Science', 'Science coursework']
      );
      await connection.query(
        'INSERT INTO subjects (name, description) VALUES (?, ?)',
        ['English', 'English Literature']
      );
      console.log('Subjects inserted');
    }

    console.log('✅ Database setup completed successfully!');
    console.log('\n📝 Sample Credentials:');
    console.log('Student Email: student@school.com');
    console.log('Student Password: student123');
    console.log('Student Roll Number: STU001');
    console.log('\nTeacher Email: teacher@school.com');
    console.log('Teacher Password: teacher123');

    await connection.end();
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

setupDatabase();
