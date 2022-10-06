const guestModel = require('../models/guestModel')
const { checkProperties } = require('../utils/checkProperties')

exports.nearbyRides = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["lat", "lon", "from_me"]
    if (checkProperties(props, json)) {
        guestModel.nearbyRides(json)
            .then(rides => {
                res.json({
                    rides: rides
                })
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load rides.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }
}

exports.getRide = (req, res) => {
    const json = req.query
    const props = ["id", "lat", "lon"]
    if (checkProperties(props, json)) {
        guestModel.getRide(json)
            .then(ride => {
                res.json({
                    ride: ride
                })
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load ride.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }
}