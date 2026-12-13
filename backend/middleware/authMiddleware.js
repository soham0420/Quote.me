const jwt = require('jsonwebtoken')

function authMiddleware(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Please log in to continue.'
    })
  }

  const token = header.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    req.user = {
      id: decoded.sub
    }

    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Your session has expired. Please log in again.'
    })
  }
}

module.exports = authMiddleware