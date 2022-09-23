const express = require('express')
const router = express.Router()

const orgController = require('../controllers/organizationsController')

router.get("/invite", orgController.invite)
router.get("/join", orgController.join)
router.get("/participant_statistics", orgController.getUserStats)

router.post("/startstop_activity", orgController.startStopActivity)

module.exports = router