const express = require('express')
const router = express.Router()

const ridesController = require('../controllers/ridesController')

router.get('/nearby', ridesController.nearbyRides)
router.get('/ride', ridesController.getRide)
router.get('/my', ridesController.getMyRides)

module.exports = router