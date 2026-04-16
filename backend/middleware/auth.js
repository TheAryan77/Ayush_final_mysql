const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const verifyStudent = (req, res, next) => {
  if (req.userRole !== 'student') {
    return res.status(403).json({ message: 'Access denied. Student only.' });
  }
  next();
};

module.exports = { verifyToken, verifyStudent };
