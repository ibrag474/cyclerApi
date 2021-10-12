const { user } = require('pg/lib/defaults')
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

//GDPR
exports.getAllUserData = (req, res) => {
    const json = {}
    json.user = req.user
    userModel.getAllUserData(json)
        .then(data => {
            res.set('Content-Disposition', `attachment; filename=all-user-data.json`)
                .status(200).send(JSON.stringify(data))
        })
        .catch(err => {
            console.log(err)
            res.status(404).json({
                "error": {
                    "message": "Failed to load user data.",
                }
            })
        })
}