const express = require('express')
const router = express.Router()

const orgController = require('../controllers/organizations/organizationsController')
const challengesController = require('../controllers/organizations/challengesController')

router.get("/invite", orgController.invite)
router.get("/participant_statistics", orgController.getUserStats)
router.get("/participant_number", orgController.getUserNumber)

router.post("/join", orgController.join)
router.post("/startstop_activity", orgController.startStopActivity)
router.post("/start_activity", orgController.startActivity)
router.post("/stop_activity", orgController.stopActivity)
router.post("/post_activity", orgController.postActivity)

router.post("/challenge", challengesController.postChallenge)

module.exports = router