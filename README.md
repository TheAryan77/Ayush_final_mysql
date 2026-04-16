# 🎓 School Management System

A full-stack CRUD application for school management where students can login with teacher-provided credentials and view their marks.

## 🎯 Features

- **Student Authentication**: Secure login system for students
- **Mark Management**: Students can view marks uploaded by teachers
- **Performance Summary**: View average, highest, and lowest scores per subject
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Data**: Integration with MySQL database

## 🏗️ Project Structure

```
final/
├── backend/          # Express.js server
│   ├── routes/       # API routes
│   ├── middleware/   # Authentication middleware
│   ├── config/       # Database configuration
│   ├── server.js     # Main server file
│   └── setup-db.js   # Database initialization script
└── frontend/         # React application
    ├── src/
    │   ├── pages/    # Login and Dashboard pages
    │   ├── styles/   # CSS files
    │   ├── App.js    # Main App component
    │   └── index.js  # React entry point
    └── package.json
```

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MySQL Server (running on localhost)

## 🚀 Installation & Setup

### 1. Database Setup

First, ensure MySQL is running on your machine.

**Backend setup:**
```bash
cd backend
npm install
```

Create a `.env` file in the backend folder (already done) and update if needed:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=school_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
```

Initialize the database:
```bash
node setup-db.js
```

This will:
- Create the database (`school_db`)
- Create necessary tables (teachers, students, subjects, marks)
- Insert sample data

**Output should show:**
```
✅ Database setup completed successfully!

📝 Sample Credentials:
Student Email: student@school.com
Student Password: student123
Student Roll Number: STU001
```

### 2. Backend Server

Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

You should see:
```
Server is running on port 5000
Database connected successfully
```

### 3. Frontend Setup

In a new terminal window:
```bash
cd frontend
npm install
npm start
```

The React app will open at `http://localhost:3000`

## 📱 Usage

### Login
1. Navigate to `http://localhost:3000`
2. Use the demo credentials:
   - **Email**: student@school.com
   - **Password**: student123

### Dashboard
After logging in, you can:
- **View All Marks**: See all marks uploaded by teachers with subject, score, and remarks
- **View Summary**: See performance summary with average, highest, and lowest scores per subject

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Student login

### Marks
- `GET /api/marks/my-marks` - Get all marks for the logged-in student
- `GET /api/marks/subject/:subjectId` - Get marks for a specific subject
- `GET /api/marks/summary` - Get performance summary

## 🗄️ Database Schema

### Students Table
```sql
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  roll_number VARCHAR(50) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Teachers Table
```sql
CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Subjects Table
```sql
CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Marks Table
```sql
CREATE TABLE marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  teacher_id INT,
  subject_id INT,
  marks DECIMAL(5, 2),
  assessment_type VARCHAR(50),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id)
)
```

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Token-based API protection
- Role-based access control

## 📝 Adding Sample Marks (from MySQL)

To add test marks for the student, use MySQL:

```sql
USE school_db;

INSERT INTO marks (student_id, teacher_id, subject_id, marks, assessment_type, remarks)
VALUES 
(1, 1, 1, 85.5, 'Midterm', 'Good performance'),
(1, 1, 2, 92, 'Quiz', 'Excellent work'),
(1, 1, 3, 78.5, 'Assignment', 'Satisfactory');
```

## 🐛 Troubleshooting

**"connect ECONNREFUSED 127.0.0.1:3306"**
- Ensure MySQL is running on your machine
- Check DB_HOST, DB_USER, and DB_PASSWORD in .env

**"Marks not showing in frontend"**
- Ensure you've inserted test data into the marks table
- Check browser console for errors
- Verify token is being sent with requests

**Port already in use**
- Change the PORT in .env (backend) or use PORT=3001 npm start (frontend)

## 📦 Technologies Used

- **Backend**: Express.js, Node.js, MySQL2, bcryptjs, JWT
- **Frontend**: React, React Router, Axios, CSS3
- **Database**: MySQL

## 🎨 Styling

The application uses a modern gradient design with:
- Responsive grid layouts
- Smooth animations and transitions
- Mobile-friendly interface
- Card-based UI components

## 🔄 Future Enhancements

- Teacher dashboard to upload marks
- Admin dashboard for user management
- Attendance tracking
- Assignment submission system
- Email notifications
- User profile management

## 📄 License

MIT License - feel free to use this project for educational purposes.

## ❓ Support

For issues or questions, check the console logs and ensure:
1. MySQL server is running
2. Backend server is started on port 5000
3. Frontend is started on port 3000
4. Environment variables are correctly set in .env
