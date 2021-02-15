const authModel = require('../models/authModel')
const { checkProperties } = require('../utils/checkProperties')

exports.loginWithFacebook = (req, res) => {
    authModel.loginWithFacebook(req.user, (err, result) => {
        if (!err) {
            res.json({
                success: {
                    message: 'Logged in successfully.',
                    token: result
                }
            })
        } else {
            res.status(401).json({
                "error": {
                    "message": err,
                    "details": response
                }
            })
        }
    })
}

exports.loginWithGoogle = (req, res) => {
    const body = req.body;
    authModel.loginWithGoogle(body.idToken)
    .then(result => {
        res.json({
            success: {
                message: 'Logged in successfully.',
                token: result
            }
        });
    })
    .catch(err => {
        res.status(401).json({
            "error": {
                "message": err,
            }
        });
    })
}