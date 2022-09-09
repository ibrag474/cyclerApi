const express = require('express')
const router = express.Router()
const passport = require('passport')

const accessMgr = require('../utils/accessManager/accessManager')

const authController = require('../controllers/authController')

router.post('/login_fb', passport.authenticate('facebook-token', {session: false}), function(req, res, next) {
    if (!req.user) {
      return res.send(401, 'User Not Authenticated')
    }
    next()
}, authController.loginWithFacebook)

router.post('/login_google',  authController.loginWithGoogle)
router.post('/auth_google_fit', accessMgr.checkToken, authController.authGoogleFit)
router.post('/get_google_fit_auth_link',  authController.getGoogleFitAuthLink)

router.post('/login_apple', authController.loginWithApple)

router.post('/login_email', authController.loginWithEmail)

router.post('/register', authController.register)
router.post('/resend_email', authController.resendEmailConfirmation)
router.post('/forgot_pswd', authController.forgotPassword)
router.post('/reset_pswd', authController.resetPassword)
router.get('/confirm_email', authController.confirmEmail)

router.post('/refresh_token', accessMgr.checkRefreshToken, authController.getAccessToken)

router.post('/logout', accessMgr.checkRefreshToken,  authController.deauthorizeDevice)

module.exports = router