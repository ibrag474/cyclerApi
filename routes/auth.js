const express = require('express')
const router = express.Router()
const passport = require('passport')

const authController = require('../controllers/authController')

router.post('/login_fb', passport.authenticate('facebook-token', {session: false}), function(req, res, next) {
    if (!req.user) {
      return res.send(401, 'User Not Authenticated')
    }
    next()
}, authController.loginWithFacebook)

router.post('/login_google',  authController.loginWithGoogle)

module.exports = router