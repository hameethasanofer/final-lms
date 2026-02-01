const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const LoginActivity = require('../models/LoginActivity');

function signToken(user) {
  // include both shapes to stay compatible with different middlewares/frontends
  const payload = {
    id: String(user._id),
    role: user.role,
    email: user.email,
    user: { id: String(user._id), role: user.role, email: user.email },
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function getRequestMeta(req) {
  const ipRaw = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';
  const ip = Array.isArray(ipRaw) ? ipRaw[0] : String(ipRaw).split(',')[0].trim();
  const userAgent = req.headers['user-agent'] || '';
  return { ip, userAgent };
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      // default to student unless explicitly sent
      role: role || 'student',
    });

    return res.status(201).json({
      message: 'User registered successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // ✅ Block / Unblock enforcement
    if (user.isBlocked) {
      const { ip, userAgent } = getRequestMeta(req);
      await LoginActivity.create({
        userId: user._id,
        role: user.role,
        action: 'BLOCKED_LOGIN',
        ip,
        userAgent,
        meta: { email: user.email },
      });
      return res.status(403).json({ message: 'You are blocked by Admin' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);

    // Track login activity
    const { ip, userAgent } = getRequestMeta(req);
    user.lastLoginAt = new Date();
    user.lastLoginIp = ip;
    user.lastUserAgent = userAgent;
    await user.save();

    // Emit activity (if socket is available)
    const activity = await LoginActivity.create({
      userId: user._id,
      role: user.role,
      action: 'LOGIN',
      ip,
      userAgent,
      meta: { email: user.email, name: user.name },
    });

    if (req.app.get('io')) {
      req.app.get('io').emit('activity:new', {
        _id: activity._id,
        userId: user._id,
        role: user.role,
        action: 'LOGIN',
        ip,
        userAgent,
        createdAt: activity.createdAt,
        meta: activity.meta,
      });
    }

    return res.json({
      token,
      role: user.role,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, preferredLanguage: user.preferredLanguage },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Optional logout endpoint (JWT is stateless, but we log it for Recent Activity)
exports.logout = async (req, res) => {
  try {
    const { ip, userAgent } = getRequestMeta(req);
    const user = req.user;
    if (!user?.id) return res.json({ message: 'Logged out' });

    const activity = await LoginActivity.create({
      userId: user.id,
      role: user.role,
      action: 'LOGOUT',
      ip,
      userAgent,
      meta: { email: user.email },
    });

    if (req.app.get('io')) {
      req.app.get('io').emit('activity:new', {
        _id: activity._id,
        userId: user.id,
        role: user.role,
        action: 'LOGOUT',
        ip,
        userAgent,
        createdAt: activity.createdAt,
        meta: activity.meta,
      });
    }

    return res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      phone: user.phone,
      linkedin: user.linkedin,
      website: user.website,
      isBlocked: user.isBlocked,
      preferredLanguage: user.preferredLanguage // Include preference in session load
    });
  } catch (err) {
    console.error('GetMe error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
