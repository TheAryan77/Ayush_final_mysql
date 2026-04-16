import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Teacher.css';

const TeacherDashboard = ({ auth, setAuth }) => {
  const [teacher, setTeacher] = useState(null);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upload');
  const [successMessage, setSuccessMessage] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const navigate = useNavigate();

  // Form states
  const [formData, setFormData] = useState({
    student_id: '',
    subject_id: '',
    marks: '',
    assessment_type: 'Quiz',
    remarks: ''
  });

  // Student creation form
  const [studentFormData, setStudentFormData] = useState({
    name: '',
    email: '',
    roll_number: ''
  });

  useEffect(() => {
    if (!auth) {
      navigate('/teacher-login');
      return;
    }

    const teacherData = JSON.parse(localStorage.getItem('teacher'));
    setTeacher(teacherData);

    fetchData();
  }, [auth, navigate]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [studentsRes, subjectsRes, marksRes] = await Promise.all([
        axios.get('/api/teacher/students', { headers }),
        axios.get('/api/teacher/subjects', { headers }),
        axios.get('/api/teacher/my-uploads', { headers })
      ]);

      setStudents(studentsRes.data.students);
      setSubjects(subjectsRes.data.subjects);
      setMarks(marksRes.data.marks);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');

    if (!formData.student_id || !formData.subject_id || !formData.marks) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/teacher/upload', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccessMessage('Marks uploaded successfully!');
      setFormData({
        student_id: '',
        subject_id: '',
        marks: '',
        assessment_type: 'Quiz',
        remarks: ''
      });

      setTimeout(() => {
        setSuccessMessage('');
        fetchData();
      }, 2000);
    } catch (error) {
      alert(error.response?.data?.message || 'Error uploading marks');
    }
  };

  const handleDeleteMark = async (markId) => {
    if (window.confirm('Are you sure you want to delete this mark?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/teacher/${markId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchData();
      } catch (error) {
        alert('Error deleting mark');
      }
    }
  };

  const handleStudentInputChange = (e) => {
    const { name, value } = e.target;
    setStudentFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setSuccessMessage('');

    if (!studentFormData.name || !studentFormData.email || !studentFormData.roll_number) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/students/create', studentFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setCreatedCredentials(response.data.credentials);
      setSuccessMessage('Student created successfully!');
      setStudentFormData({
        name: '',
        email: '',
        roll_number: ''
      });

      setTimeout(() => {
        setSuccessMessage('');
        fetchData();
      }, 3000);
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating student');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/students/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchData();
      } catch (error) {
        alert('Error deleting student');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('teacher');
    localStorage.removeItem('userRole');
    setAuth(false);
    navigate('/teacher-login');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {teacher?.name}! 👨‍🏫</h1>
          <p className="teacher-email">{teacher?.email}</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      <main className="dashboard-main">
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            📝 Upload Marks
          </button>
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            📋 Uploaded Marks
          </button>
          <button
            className={`tab-btn ${activeTab === 'create-student' ? 'active' : ''}`}
            onClick={() => setActiveTab('create-student')}
          >
            ➕ Create Student
          </button>
          <button
            className={`tab-btn ${activeTab === 'all-students' ? 'active' : ''}`}
            onClick={() => setActiveTab('all-students')}
          >
            👥 All Students
          </button>
        </div>

        {activeTab === 'upload' && (
          <div className="tab-content">
            <h2>Upload Student Marks</h2>

            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <form onSubmit={handleSubmit} className="upload-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="student_id">Student *</label>
                  <select
                    id="student_id"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.name} ({student.roll_number})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="subject_id">Subject *</label>
                  <select
                    id="subject_id"
                    name="subject_id"
                    value={formData.subject_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(subject => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="marks">Marks (0-100) *</label>
                  <input
                    type="number"
                    id="marks"
                    name="marks"
                    min="0"
                    max="100"
                    value={formData.marks}
                    onChange={handleInputChange}
                    placeholder="Enter marks"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="assessment_type">Assessment Type *</label>
                  <select
                    id="assessment_type"
                    name="assessment_type"
                    value={formData.assessment_type}
                    onChange={handleInputChange}
                  >
                    <option value="Quiz">Quiz</option>
                    <option value="Midterm">Midterm</option>
                    <option value="Final">Final</option>
                    <option value="Assignment">Assignment</option>
                    <option value="Project">Project</option>
                    <option value="Practical">Practical</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="remarks">Remarks (Optional)</label>
                <textarea
                  id="remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleInputChange}
                  placeholder="Add any remarks for the student"
                  rows="3"
                />
              </div>

              <button type="submit" className="submit-btn">Upload Marks</button>
            </form>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="tab-content">
            <h2>Your Uploaded Marks</h2>

            {marks.length === 0 ? (
              <p className="no-data">No marks uploaded yet.</p>
            ) : (
              <div className="marks-table">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll Number</th>
                      <th>Subject</th>
                      <th>Marks</th>
                      <th>Type</th>
                      <th>Remarks</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map(mark => (
                      <tr key={mark.id}>
                        <td>{mark.student_name}</td>
                        <td>{mark.roll_number}</td>
                        <td>{mark.subject_name}</td>
                        <td className="marks-score">{mark.marks}</td>
                        <td>{mark.assessment_type}</td>
                        <td className="remarks-cell">{mark.remarks || '-'}</td>
                        <td className="date-cell">
                          {new Date(mark.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteMark(mark.id)}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'create-student' && (
          <div className="tab-content">
            <h2>Create New Student</h2>

            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            {createdCredentials && (
              <div className="credentials-box">
                <h3>✅ Student Created Successfully!</h3>
                <p className="credential-item">
                  <strong>Name:</strong> {createdCredentials.name}
                </p>
                <p className="credential-item">
                  <strong>Email:</strong> {createdCredentials.email}
                </p>
                <p className="credential-item">
                  <strong>Roll Number:</strong> {createdCredentials.roll_number}
                </p>
                <p className="credential-item password-highlight">
                  <strong>Password:</strong> {createdCredentials.password}
                </p>
                <p className="credential-note">⚠️ Make sure to save this password! It will only be shown once.</p>
                <p className="credential-note">📌 {createdCredentials.login_tip}</p>
                <button 
                  className="clear-btn"
                  onClick={() => setCreatedCredentials(null)}
                >
                  Got it!
                </button>
              </div>
            )}

            <form onSubmit={handleCreateStudent} className="upload-form">
              <div className="form-group">
                <label htmlFor="name">Student Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={studentFormData.name}
                  onChange={handleStudentInputChange}
                  placeholder="Full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={studentFormData.email}
                  onChange={handleStudentInputChange}
                  placeholder="student@school.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="roll_number">Roll Number *</label>
                <input
                  type="text"
                  id="roll_number"
                  name="roll_number"
                  value={studentFormData.roll_number}
                  onChange={handleStudentInputChange}
                  placeholder="e.g., STU001"
                  required
                />
              </div>

              <button type="submit" className="submit-btn">Create Student</button>
            </form>
          </div>
        )}

        {activeTab === 'all-students' && (
          <div className="tab-content">
            <h2>All Students</h2>

            {students.length === 0 ? (
              <p className="no-data">No students found.</p>
            ) : (
              <div className="students-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Roll Number</th>
                      <th>Created Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(student => (
                      <tr key={student.id}>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td className="roll-number">{student.roll_number}</td>
                        <td className="date-cell">
                          {new Date(student.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteStudent(student.id)}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default TeacherDashboard;
