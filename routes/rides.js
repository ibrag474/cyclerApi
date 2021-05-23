const express = require('express')
const router = express.Router()

const ridesController = require('../controllers/ridesController')

router.get('/nearby', ridesController.nearbyRides)
router.get('/ride', ridesController.getRide)
router.get('/strava-ride', ridesController.getStravaRide)
router.get('/my', ridesController.getMyRides)
router.get('/strava-my', ridesController.getMyStravaRides)
router.get('/join', ridesController.joinRide)
router.get('/leave', ridesController.leaveRide)

router.post('/ride', ridesController.postRide)

router.put('/ride', ridesController.editRide)

router.delete('/ride', ridesController.deleteRide)

module.exports = router