const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signUser } = require('../middleware/auth');

function safeUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
  };
}

async function register(req, res) {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ $or: [{ email: normalizedEmail }, { username: username.trim() }] });
    if (existing) {
      return res.status(409).json({ message: 'Username or email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username: username.trim(), email: normalizedEmail, passwordHash });
    const token = signUser(user);

    return res.status(201).json({ user: safeUser(user), token });
  } catch (err) {
    console.error('[user-service] Registration failed:', err.message);
    return res.status(500).json({ message: 'Registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || user.accountStatus !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signUser(user);
    return res.status(200).json({ user: safeUser(user), token });
  } catch (err) {
    console.error('[user-service] Login failed:', err.message);
    return res.status(500).json({ message: 'Login failed' });
  }
}

async function getMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.accountStatus !== 'ACTIVE') {
      return res.status(401).json({ message: 'User account is unavailable' });
    }
    return res.status(200).json({ user: safeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load user profile' });
  }
}

module.exports = { register, login, getMe };
