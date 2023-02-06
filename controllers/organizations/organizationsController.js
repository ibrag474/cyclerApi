const organizationsModel = require('../../models/organizations/organizationsModel')
const { checkProperties } = require('../../utils/checkProperties')

exports.invite = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["organization_id"]
    if (checkProperties(props, json)) {
        organizationsModel.createInvite(json)
            .then(invite => {
                res.json({
                    success: {
                        invitationLink: invite
                    }
                })
            })
            .catch(err => {
                console.log("get /organizations/invite", err)
                if (err.code === "inviteGenError") {
                    console.error(err.exception)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to get invite.",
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
                    res.status(400).json({
                        "error": {
                            "message": "Failed to get invite.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.join = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["token"]
    if (checkProperties(props, json)) {
        organizationsModel.join(json)
            .then(status => {
                res.json({
                    success: {
                        message: "Joined"
                    }
                })
            })
            .catch(err => {
                if (err.code === "notJoined") {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": "Failed to join organization.",
                        }
                    })
                } else {
                    console.log("get /organizations/join", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to join organization.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getUserStats = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["organization_id", "period"]
    if (checkProperties(props, json)) {
        organizationsModel.getUserStats(json)
            .then(data => {
                res.json({
                    statistics: data
                })
            })
            .catch(err => {
                if (err.code === "noPermission") {
                    res.status(400).json({
                        "error": {
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log("get /organizations/analytics", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load participant statistics.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.startStopActivity = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["lat", "lon"]
    if (checkProperties(props, json)) {
        organizationsModel.startStopActivity(json)
            .then(code => {
                res.json({
                    success: {
                        code: code,
                        message: "Activity recorded."
                    }
                })
            })
            .catch(err => {
                if (err.code === "noPermission") {
                    res.status(400).json({
                        "error": {
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log("POST /organizations/startstop_activity", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load participant statistics.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.startActivity = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["lat", "lon", "date"]
    if (checkProperties(props, json)) {
        organizationsModel.startActivity(json)
            .then(newActivityId => {
                res.json({
                    success: {
                        activityId: newActivityId,
                        message: "Activity started."
                    }
                })
            })
            .catch(err => {
                if (err.code === "noPermission") {
                    res.status(400).json({
                        "error": {
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log("POST /organizations/start_activity", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load participant statistics.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.stopActivity = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["lat", "lon", "date", "id"]
    if (checkProperties(props, json)) {
        organizationsModel.stopActivity(json)
            .then(status => {
                res.json({
                    success: {
                        status: status,
                        message: "Activity stopped."
                    }
                })
            })
            .catch(err => {
                if (err.code === "noPermission") {
                    res.status(400).json({
                        "error": {
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log("POST /organizations/stop_activity", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load participant statistics.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.postActivity = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["startLat", "startLon", "finishLat", "finishLon", "startDate", "finishDate"]
    if (checkProperties(props, json)) {
        organizationsModel.postActivity(json)
            .then(status => {
                res.json({
                    success: {
                        status: status,
                        message: "Activity recorded."
                    }
                })
            })
            .catch(err => {
                if (err.code === "noPermission") {
                    res.status(400).json({
                        "error": {
                            "code": "noPermission",
                            "message": err.msg,
                        }
                    })
                } else if (err.code === "distanceZero") {
                    res.status(400).json({
                        "error": {
                            "code": "distanceZero",
                            "message": err.msg,
                        }
                    })
                } else {
                    console.log("POST /organizations/stop_activity", err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load participant statistics.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters." } })
    }
}

exports.getUserNumber = (req, res) => {
    const json = req.query
    json.user = req.user
    const props = ["organization_id"]
    if (checkProperties(props, json)) {
        organizationsModel.getUserNumber(json)
            .then(data => {
                res.json({
                    success: data
                })
            })
            .catch(err => {
                console.log("get /organizations/participant_number", err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load participant statistics.",
                    }
                })
            })
    } else {
        res.status(500).json({ error: { message: "Missing parameters." } })
    }
}