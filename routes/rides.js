const express = require('express')
const router = express.Router()

const ridesController = require('../controllers/ridesController')

router.get('/nearby', ridesController.nearbyRides)
router.get('/ride', ridesController.getRide)
router.get('/my', ridesController.getMyRides)

router.post('/ride', ridesController.postRide)

router.put('/ride', ridesController.editRide)

router.delete('/ride', ridesController.deleteRide)

module.exports = router