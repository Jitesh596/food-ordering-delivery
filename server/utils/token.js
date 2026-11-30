import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'quickbite-dev-secret-change-in-production';
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || `${getSecret()}-refresh`;

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, name: user.name },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { id: user._id.toString(), type: 'refresh' },
    getRefreshSecret(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getSecret());
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, getRefreshSecret());
}
