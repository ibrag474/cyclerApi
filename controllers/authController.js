const authModel = require('../models/authModel')
const { checkProperties } = require('../utils/checkProperties')

exports.loginWithFacebook = (req, res) => {
    authModel.loginWithFacebook(req.user, req.body, (err, result) => {
        if (!err) {
            res.json({
                success: {
                    message: 'Logged in successfully.',
                    refreshToken: result.refreshToken,
                    accessToken: result.accessToken
                }
            })
        } else {
            res.status(401).json({
                "error": {
                    "message": err
                }
            })
        }
    })
}

exports.loginWithGoogle = (req, res) => {
    const body = req.body;
    authModel.loginWithGoogle(body)
    .then(result => {
        res.json({
            success: {
                message: 'Logged in successfully.',
                refreshToken: result.refreshToken,
                accessToken: result.accessToken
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

exports.loginWithApple = (req, res) => {
    const body = req.body;
    authModel.loginWithApple(body)
    .then(result => {
        res.json({
            success: {
                message: 'Logged in successfully.',
                refreshToken: result.refreshToken,
                accessToken: result.accessToken
            }
        });
    })
    .catch(err => {
        console.log(err)
        res.status(401).json({
            "error": {
                "message": "Failed to log you in."
                + " If you are a first time user, please remove app from" 
                + " Settings > Apple ID > Password & Security > Apps Using Apple ID"
                + " and try again.",
            }
        });
    })
}

exports.getAccessToken = (req, res) => {
    const refreshToken = req.refreshToken
    authModel.getAccessToken(refreshToken)
    .then(token => {
        res.json({
            success: {
                token: token
            }
        });
    })
    .catch(err => {
        console.log(err)
        if (err.code === "tokenExpired") {
            res.status(401).json({
                error: {
                    code: err.code
                }
            });
        } else if (err.code === "refreshFailed") {
            res.status(500).json({
                error: {
                    code: undefined
                }
            });
        } else if (err.code === "db") {
            res.status(500).json({
                error: {
                    code: undefined
                }
            });
        }
    })
}

exports.deauthorizeDevice = (req, res) => {
    authModel.deauthorizeDevice(req.refreshToken)
    .then(() => {
        res.json({
            success: {
                message: 'Logged out successfully.'
            }
        });
    })
    .catch(err => {
        console.log(err)
        res.status(403).json({
            "error": {
                "message": "Failed to logout",
            }
        });
    })
}