import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TeacherLogin from './pages/TeacherLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import './App.css';

function App() {
  const [auth, setAuth] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    // Check if token is still valid when app loads
    const token = localStorage.getItem('token');
    setAuth(!!token);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login setAuth={setAuth} />} />
        <Route path="/teacher-login" element={<TeacherLogin setAuth={setAuth} />} />
        <Route
          path="/dashboard"
          element={auth ? <Dashboard auth={auth} setAuth={setAuth} /> : <Navigate to="/" />}
        />
        <Route
          path="/teacher-dashboard"
          element={auth ? <TeacherDashboard auth={auth} setAuth={setAuth} /> : <Navigate to="/teacher-login" />}
        />
      </Routes>
    </Router>
  );
}

export default App;
