const jwt = require('jsonwebtoken');
const env = require('../config/environment');

function signToken(payload, expiresIn = env.jwtExpiresIn) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtRefreshExpiresIn });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (error) {
    return null;
  }
}

function decodeToken(token) {
  return jwt.decode(token);
}

module.exports = {
  signToken,
  signRefreshToken,
  verifyToken,
  decodeToken,
};
