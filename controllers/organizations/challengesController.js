const challengesModel = require('../../models/organizations/challengesModel')

exports.postRide = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = [
        "lat", "lon", "user", "avg_speed", "distance",
        "duration", "group_type", "bike_type", "date",
        "title", "comment", "start_lat", "start_lon",
        "trackpoints", "source", "organization_id"
    ]
    if (checkProperties(props, json)) {
        ridesModel.postRide(json)
            .then(ride => {
                res.json({
                    success: {
                        message: "Ride posted.",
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
                } else {
                    console.log(err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to post ride.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.editRide = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = [
        "lat", "lon", "user", "avg_speed", "distance",
        "duration", "group_type", "bike_type", "date",
        "title", "comment", "start_lat", "start_lon"
    ]
    if (checkProperties(props, json)) {
        ridesModel.editRide(json)
            .then(rides => {
                res.json({
                    success: {
                        message: "Ride posted."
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
                } else if (err.code === "noTitleErr") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else if (err.code === "editPastRideErr") {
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
                            "message": "Failed to edit ride.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}