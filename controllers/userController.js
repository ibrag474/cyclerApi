const userModel = require('../models/userModel')
const { checkProperties } = require('../utils/checkProperties')

exports.connectToStrava = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["code", "scope"]
    if (checkProperties(props, json)) {
        userModel.connectToStrava(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Connected."
                    }
                })
            })
            .catch(err => {
                res.status(400).json({
                    error: {
                        message: err
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }
}

exports.getMyOrganizations = (req, res) => {
    const json = {}
    json.user = req.user
    userModel.getMyOrganizations(json)
        .then(data => {
            res.json({
                organizations: data
            })
        })
        .catch(err => {
            console.log("get /user/organizations", err)
            res.status(400).json({
                "error": {
                    "message": "Failed to load your organizations.",
                }
            })
        })
}

exports.getMyStatistics = async (req, res) => {
    const json = req.query
    json.user = req.user
    userModel.getMyStatistics(json)
        .then(data => {
            res.json({
                statistics: data
            })
        })
        .catch(err => {
            console.log("get /user/statistics", err)
            res.status(400).json({
                "error": {
                    "message": "Failed to get statistics.",
                }
            })
        })
}

exports.getUserCountInArea = (req, res) => {
    console.log("rerer")
    const json = req.query
    const props = ["lat", "lon"]
    if (checkProperties(props, json)) {
        userModel.getUserCountInArea(json)
            .then(data => {
                res.json({
                    success: data
                })
            })
            .catch(err => {
                console.log("get /user/nearby", err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to count users in area.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Request has missing parameters!" } })
    }
}

exports.getUserPublicProfile = (req, res) => {
    const json = req.query
    const props = ["userid"]
    if (checkProperties(props, json)) {
        userModel.getUserPublicProfile(json)
            .then(user => {
                res.json({
                    user: user
                })
            })
            .catch(err => {
                if (err.code === "UserNotFound") {
                    res.status(404).json({
                        "error": {
                            "message": "User profile not found.",
                        }
                    })
                } else {
                    console.log(err)
                    res.status(400).json({
                        "error": {
                            "message": "Failed to load user profile.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Request has missing parameters!" } })
    }
}

exports.getPreferences = (req, res) => {
    userModel.getPreferences(req.user)
        .then(prefs => {
            res.json({
                prefs: prefs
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
}

exports.updatePreferences = (req, res) => {
    const json = req.body
    const props = ["prefs"]
    json.user = req.user
    if (checkProperties(props, json)) {
        userModel.updatePreferences(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Settings update successful."
                    }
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

exports.deleteAccount = (req, res) => {
    userModel.deleteAccount(req.user)
        .then(() => {
            res.json({
                success: {
                    message: "Account deleted successfully."
                }
            })
        })
        .catch(err => {
            console.log(err)
            res.status(400).json({
                "error": {
                    "message": "Failed to delete account.",
                }
            })
        })
}