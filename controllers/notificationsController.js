const ntModel = require('../models/notificationsModel')
const { checkProperties } = require('../utils/checkProperties')

exports.registerPushToken = (req, res) => {
    const json = req.body
    json.userid = req.user.userid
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
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }

}