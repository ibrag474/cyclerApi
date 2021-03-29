const express = require('express')
const router = express.Router()

const ntController = require('../controllers/notificationsController')

router.post('/token', ntController.registerPushToken)

module.exports = router