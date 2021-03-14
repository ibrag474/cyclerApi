const userModel = require('../models/userModel')
const { checkProperties } = require('../utils/checkProperties')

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