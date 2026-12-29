const jwt = require('jsonwebtoken');

function verifyJwt(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'cake-delight-dev-secret');
    if (!payload.sub) return res.status(401).json({ message: 'Invalid authentication token' });

    // Never trust an x-user-id supplied by the client. The gateway derives it
    // exclusively from the verified JWT and overwrites the downstream header.
    delete req.headers['x-user-id'];
    req.headers['x-user-id'] = String(payload.sub);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
}

function protectRatings(req, res, next) {
  if (req.method === 'GET') return next();
  return verifyJwt(req, res, next);
}

module.exports = { verifyJwt, protectRatings };
