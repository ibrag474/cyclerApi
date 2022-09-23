const express = require('express')
const router = express.Router()

const userController = require('../controllers/userController')

router.get('/organizations', userController.getMyOrganizations)
router.get('/statistics', userController.getMyStatistics)
router.get('/settings', userController.getPreferences)
router.get('/nearby', userController.getUserCountInArea)
router.get('/profile', userController.getUserPublicProfile)

router.post('/connect_strava', userController.connectToStrava)

router.put('/settings', userController.updatePreferences)

router.delete('/delete_account', userController.deleteAccount)

module.exports = router