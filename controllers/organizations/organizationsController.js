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
                    console.log("get /organizations/startstop_activity", err)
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