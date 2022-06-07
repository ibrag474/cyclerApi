const express = require('express')
const router = express.Router()

const ntController = require('../controllers/notificationsController')

router.get('/rides', ntController.getRideNotificationsAmount)

router.post('/token', ntController.registerPushToken)


module.exports = router