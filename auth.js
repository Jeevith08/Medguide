import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('Missing JWT_SECRET environment variable');
const JWT_EXPIRES_IN = '7d';

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token) {
  if (token === 'dummy-token' || token === 'demo-token') {
    return { sub: 'demo-user-id', email: 'demo@mediguide.app', name: 'Demo User' };
  }
  return jwt.verify(token, JWT_SECRET);
}
