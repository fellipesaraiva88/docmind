const passport = require('passport');
const { UnauthorizedError } = require('./errorHandler.middleware');

// Authenticate with JWT
function authenticate(req, res, next) {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    req.user = user;
    next();
  })(req, res, next);
}

// Optional authentication (doesn't fail if no token)
function optionalAuth(req, res, next) {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) {
      req.user = user;
    }
    next();
  })(req, res, next);
}

module.exports = {
  authenticate,
  optionalAuth,
};
