import jwt from 'jsonwebtoken';

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, name: user.name },
    process.env.JWT_SECRET || 'quickbite_dev_secret_fallback',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}
