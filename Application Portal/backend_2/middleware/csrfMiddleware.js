import csrf from 'csurf';

export const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
    signed: true,
    key: '_csrf'
  },
  ignoreMethods: ['GET', 'HEAD', 'OPTIONS'],
  value: (req) =>
    (req.body && (req.body._csrf || req.body.csrf)) ||
    (req.query && (req.query._csrf || req.query.csrf)) ||
    req.headers['x-csrf-token'] ||
    req.headers['x-xsrf-token']
});

export const csrfErrorHandler = (err, req, res, next) => {
  if (err && err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ success: false, message: 'Invalid CSRF token', code: 'INVALID_CSRF_TOKEN' });
  }
  next(err);
};

export default csrfProtection;
