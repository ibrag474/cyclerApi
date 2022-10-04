const express = require('express')
const router = express.Router()

const orgController = require('../controllers/organizations/organizationsController')

router.get("/invite", orgController.invite)
router.get("/participant_statistics", orgController.getUserStats)

router.post("/join", orgController.join)
router.post("/startstop_activity", orgController.startStopActivity)

module.exports = router