const express = require('express')
const router = express.Router()

const userController = require('../controllers/userController')

router.get('/settings', userController.getPreferences)
router.get("/userData", userController.getAllUserData)

router.post('/connect_strava', userController.connectToStrava)

router.put('/settings', userController.updatePreferences)

module.exports = router