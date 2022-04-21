const express = require('express')
const router = express.Router()

const roleMgr = require('../utils/accessManager/roleManager')

const ridesController = require('../controllers/rides/ridesController')
const commentsController = require('../controllers/rides/commentsController')

router.get('/nearby', ridesController.nearbyRides)
router.get('/ride', ridesController.getRide)
router.get(
    "/ride/participants",
    (req, res, next) => {
        roleMgr.getPermission("download_ride_participants", req, res, next)
    },
    ridesController.getRideParticipants
)
router.get('/gpx', ridesController.getRideGpx)
router.get('/strava-ride', ridesController.getStravaRide)
router.get('/my', ridesController.getMyRides)
router.get('/strava-my', ridesController.getMyStravaRides)
router.get('/join', ridesController.joinRide)
router.get('/leave', ridesController.leaveRide)

router.get('/comments', commentsController.getComments)
router.get('/comments/mute', commentsController.getMuteDisqusStatus)

router.post('/ride', ridesController.postRide)

router.post('/comment', commentsController.postComment)
router.post('/comments/mute', commentsController.changeMuteDisqusStatus)

router.put('/ride', ridesController.editRide)

router.delete('/ride', ridesController.deleteRide)

module.exports = router