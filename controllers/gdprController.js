const gdprModel = require('../models/gdprModel')

exports.createDataDownloadToken = (req, res) => {
    const json = {}
    json.user = req.user
    gdprModel.createDataDownloadToken(json)
        .then(token => {
            res.json({
                success: {
                    token: token
                }
            })
        })
        .catch(err => {
            console.log(err)
            res.status(404).json({
                "error": {
                    "message": "Failed to create download token.",
                }
            })
        })
}

exports.getAllUserData = (req, res) => {
    const token = req.query.token
    gdprModel.getAllUserData(token)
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