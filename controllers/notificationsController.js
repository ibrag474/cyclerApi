const ntModel = require('../models/notificationsModel')
const { checkProperties } = require('../utils/checkProperties')

exports.registerPushToken = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["pushToken"]
    if (checkProperties(props, json)) {
        ntModel.registerPushToken(json)
            .then(() => {
                res.json({
                    success: {
                        message: 'Registered push token successfully.'
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to register push token."
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing parameters" } })
    }

}

exports.getRideNotificationsAmount = (req, res) => {
    const json = req.body
    json.user = req.user
    
    ntModel.getRideNotificationsAmount(json.user.userid)
    .then(amount => {
        res.send({
            newRidesCount: amount
        })
    })
    .catch(err => {
        console.log(err)
        res.status(400).json({
            "error": {
                "message": "Failed to get ride notification amount."
            }
        })
    })
}