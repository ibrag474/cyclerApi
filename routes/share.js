const express = require('express')
const router = express.Router()

const rideSharing = require("../utils/rideSharing/share")

router.get('/', rideSharing.shareRide)
router.get('/style.css', (req, res) => {
    res.sendFile("utils/rideSharing/style.css", { root: '.' })
})


module.exports = router