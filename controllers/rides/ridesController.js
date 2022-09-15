const ridesModel = require('../../models/rides/ridesModel')
const { checkProperties } = require('../../utils/checkProperties')

exports.nearbyRides = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["lat", "lon", "from_me"]
    if (checkProperties(props, json)) {
        ridesModel.nearbyRides(json)
            .then(rides => {
                res.json({
                    rides: rides
                })
            })
            .catch(err => {
                console.log("get /rides/nearby", err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load rides.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getOrganizationRides = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["lat", "lon", "organizationId"]
    if (checkProperties(props, json)) {
        ridesModel.getOrganizationRides(json)
            .then(rides => {
                res.json({
                    rides: rides
                })
            })
            .catch(err => {
                console.log("get /rides/organization", err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load organization rides.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getRide = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id", "lat", "lon"]
    if (checkProperties(props, json)) {
        ridesModel.getRide(json)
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
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getRideParticipants = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id"]
    if (checkProperties(props, json)) {
        ridesModel.getRideParticipants(json)
            .then(participants => {
                res.json({
                    ride: {
                        participants: participants
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load ride participants.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getRideGpx = (req, res) => {
    const json = req.query
    const props = ["id"]
    if (checkProperties(props, json)) {
        ridesModel.getRideGpx(json)
            .then(gpxString => {
                res.attachment('cyqler_export.gpx').send(gpxString);
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load ride gpx.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getStravaRide = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id", "lat", "lon"]
    if (checkProperties(props, json)) {
        ridesModel.getStravaRide(json)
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
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getMyRides = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["lat", "lon", "user"]
    if (checkProperties(props, json)) {
        ridesModel.getMyRides(json)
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
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getMyStravaRides = (req, res) => {
    ridesModel.getMyStravaRides(req.user)
        .then(rides => {
            res.json({
                rides: rides
            })
        })
        .catch(err => {
            if (err.code === "strvNotConn") {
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
                        "message": "Failed to load rides.",
                    }
                })
            }
        })
}

exports.postRide = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = [
        "lat", "lon", "user", "avg_speed", "distance",
        "duration", "group_type", "bike_type", "date",
        "title", "comment", "start_lat", "start_lon",
        "trackpoints", "source"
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

exports.deleteRide = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id"]

    if (checkProperties(props, json)) {
        ridesModel.deleteRide(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Ride deleted."
                    }
                })
            })
            .catch(err => {
                if (err.message === "participant_exist") {
                    res.status(400).json({
                        "error": {
                            "message": "Rides with participants cannot be deleted.",
                        }
                    })
                } else {
                    console.log(err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to delete ride.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.joinRide = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id"]
    if (checkProperties(props, json)) {
        ridesModel.joinRide(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Joined."
                    }
                })
            })
            .catch(err => {
                console.log(err)
                if (err.code == "userLimit") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else if (err.code == "notOrgPart") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else {
                    res.status(400).json({
                        "error": {
                            "message": "Failed to join ride.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.leaveRide = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["id"]
    if (checkProperties(props, json)) {
        ridesModel.leaveRide(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Leaved."
                    }
                })
            })
            .catch(err => {
                console.log(err)
                if (err.code == "ridePast") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else {
                    res.status(400).json({
                        "error": {
                            "message": "Failed to leave ride.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}