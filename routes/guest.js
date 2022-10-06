const express = require('express')
const router = express.Router()

const guestController = require('../controllers/guestController')

router.get('/nearby', guestController.nearbyRides)
router.get('/ride', guestController.getRide)

module.exports = router