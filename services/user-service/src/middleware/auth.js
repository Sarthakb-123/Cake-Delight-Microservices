const jwt = require('jsonwebtoken');

function signUser(user) {
  return jwt.sign(
    { sub: user._id.toString(), username: user.username, email: user.email, role: user.role || 'USER' },
    process.env.JWT_SECRET || 'cake-delight-dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'cake-delight-dev-secret');
}

module.exports = { signUser, verifyToken };
