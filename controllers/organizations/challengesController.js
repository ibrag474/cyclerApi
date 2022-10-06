const challengesModel = require('../../models/organizations/challengesModel')
const { checkProperties } = require('../../utils/checkProperties')

exports.postChallenge = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = [
        "lat", "lon", "user", "avg_speed", "distance",
        "duration", "group_type", "bike_type", "date",
        "title", "comment", "start_lat", "start_lon",
        "trackpoints", "source", "organization_id"
    ]
    if (checkProperties(props, json)) {
        challengesModel.postChallenge(json)
            .then(ride => {
                res.json({
                    success: {
                        message: "Challenge posted.",
                        newRideId: ride.newRideId
                    }
                })
            })
            .catch(err => {
                if (err.code === "startTooFar") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else if (err.code === "mapUploadErr") {
                    console.error(err)
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else if (err.code === "noTitleErr") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else if (err.code === "notAdmin") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log(err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to post challenge."
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}