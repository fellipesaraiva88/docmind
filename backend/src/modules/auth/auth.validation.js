const { ValidationError } = require('../../middleware/errorHandler.middleware');

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    throw new ValidationError('Invalid email format');
  }
  return email.toLowerCase().trim();
}

function validatePassword(password) {
  if (!password || password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters');
  }
  return password;
}

function validateName(name) {
  if (!name || name.trim().length < 2) {
    throw new ValidationError('Name must be at least 2 characters');
  }
  return name.trim();
}

function validateRegisterInput(data) {
  return {
    email: validateEmail(data.email),
    password: validatePassword(data.password),
    name: validateName(data.name),
  };
}

function validateLoginInput(data) {
  return {
    email: validateEmail(data.email),
    password: data.password,
  };
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateRegisterInput,
  validateLoginInput,
};
