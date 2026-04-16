import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Dashboard.css';

const Dashboard = ({ auth, setAuth }) => {
  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all-marks');
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth) {
      navigate('/');
      return;
    }

    const studentData = JSON.parse(localStorage.getItem('student'));
    setStudent(studentData);

    fetchMarks();
    fetchSummary();
  }, [auth, navigate]);

  const fetchMarks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/marks/my-marks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMarks(response.data.marks);
    } catch (error) {
      console.error('Error fetching marks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/marks/summary', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('student');
    setAuth(false);
    navigate('/');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {student?.name}! 👋</h1>
          <div className="student-info">
            <p>Roll Number: {student?.roll_number}</p>
            <p>Email: {student?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      <main className="dashboard-main">
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'all-marks' ? 'active' : ''}`}
            onClick={() => setActiveTab('all-marks')}
          >
            📊 All Marks
          </button>
          <button
            className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            📈 Summary
          </button>
        </div>

        {activeTab === 'all-marks' && (
          <div className="tab-content">
            <h2>Your Marks</h2>
            {marks.length === 0 ? (
              <p className="no-data">No marks uploaded yet.</p>
            ) : (
              <div className="marks-grid">
                {marks.map((mark) => (
                  <div key={mark.id} className="mark-card">
                    <div className="mark-header">
                      <h3>{mark.subject_name}</h3>
                      <span className="assessment-badge">{mark.assessment_type}</span>
                    </div>
                    <div className="mark-body">
                      <p className="mark-score">
                        Score: <strong>{mark.marks}/100</strong>
                      </p>
                      <p className="mark-teacher">Teacher: {mark.teacher_name}</p>
                      {mark.remarks && (
                        <p className="mark-remarks">📝 {mark.remarks}</p>
                      )}
                      <p className="mark-date">
                        {new Date(mark.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="tab-content">
            <h2>Your Performance Summary</h2>
            {summary.length === 0 ? (
              <p className="no-data">No assessment data available yet.</p>
            ) : (
              <div className="summary-table">
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Average</th>
                      <th>Highest</th>
                      <th>Lowest</th>
                      <th>Assessments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.map((item, index) => (
                      <tr key={index}>
                        <td>{item.subject_name}</td>
                        <td className="score">
                          {parseFloat(item.average_marks).toFixed(2)}
                        </td>
                        <td className="score highlight-high">
                          {item.highest_marks}
                        </td>
                        <td className="score highlight-low">
                          {item.lowest_marks}
                        </td>
                        <td>{item.total_assessments}</td>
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

export default Dashboard;
