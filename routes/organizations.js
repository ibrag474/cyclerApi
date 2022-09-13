const express = require('express')
const router = express.Router()

const orgController = require('../controllers/organizationsController')

router.get('/invite', orgController.invite)
router.get('/join', orgController.join)

module.exports = router