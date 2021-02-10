const express = require('express')
const router = express.Router()

const ridesController = require('../controllers/ridesController')

router.get('/nearby', ridesController.nearbyRides)

module.exports = router