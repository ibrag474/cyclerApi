const express = require('express')
const router = express.Router()

const authController = require('../controllers/authController')

router.post('/login', authController.login)
router.post('/create_account', authController.createNewAccount)
router.post('/activate_account', authController.activateAccount)


module.exports = router