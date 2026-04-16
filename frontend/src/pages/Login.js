import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/Auth.css';

const Login = ({ setAuth }) => {
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loginType, setLoginType] = useState('email'); // 'email' or 'roll_number'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loginData = {
        password
      };

      if (loginType === 'email') {
        loginData.email = email;
      } else {
        loginData.roll_number = rollNumber;
      }

      const response = await axios.post('/api/auth/login', loginData);

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('student', JSON.stringify(response.data.student));

      setAuth(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🎓 School Management System</h1>
        <h2>Student Login</h2>

        {error && <div className="error-message">{error}</div>}

        <div className="login-type-selector">
          <label>
            <input
              type="radio"
              value="email"
              checked={loginType === 'email'}
              onChange={(e) => setLoginType(e.target.value)}
            />
            Login with Email
          </label>
          <label>
            <input
              type="radio"
              value="roll_number"
              checked={loginType === 'roll_number'}
              onChange={(e) => setLoginType(e.target.value)}
            />
            Login with Roll Number
          </label>
        </div>

        <form onSubmit={handleSubmit}>
          {loginType === 'email' ? (
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="roll_number">Roll Number</label>
              <input
                type="text"
                id="roll_number"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g., STU001"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: student@school.com</p>
          <p>Password: student123</p>
        </div>

        <div className="login-footer">
          <p>Are you a teacher? <Link to="/teacher-login">Teacher Login</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
