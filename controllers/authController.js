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

exports.getGoogleFitAuthLink = (req, res) => {
    authModel.getGoogleFitAuthLink()
    .then(url => {
        res.json({
            success: {
                url: url,
                msg: "Google Fit auth url generated successfully."
            }
        })
    })
    .catch(err => {
        console.log(err)
        res.status(401).json({
            "error": {
                "message": "Google Fit auth url generation failed.",
            }
        });
    })
}

exports.authGoogleFit = (req, res) => {
    const body = req.body
    body.user = req.user
    authModel.authGoogleFit(body)
    .then(() => {
        res.json({
            success: {
                msg: "got it"
            }
        })
    })
    .catch(err => {
        if (err.code === "storeTokenFail") {
            console.log(err.exception)
            res.status(401).json({
                "error": {
                    "code": err.code,
                    "message": err.msg,
                }
            });
        } else {
            console.log(err)
            res.status(401).json({
                "error": {
                    "message": "Failed to store token",
                }
            })
        }
    })
}

exports.loginWithGoogle = (req, res) => {
    const body = req.body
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

exports.loginWithEmail = (req, res) => {
    const json = req.body
    const props = ["email", "password"]
    if (checkProperties(props, json)) {
        authModel.loginWithEmail(json)
            .then(result => {
                res.json({
                    success: {
                        message: 'Logged in successfully.',
                        refreshToken: result.refreshToken,
                        accessToken: result.accessToken
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(403).json({
                    error: {
                        msg: err.msg
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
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


exports.register = (req, res) => {
    const json = req.body
    const props = ["email", "password", "name", "surname"]
    if (checkProperties(props, json)) {
        authModel.register(json)
            .then(status => {
                res.json({
                    success: {
                        message: "Registered successfully."
                    }
                })
            })
            .catch(err => {
                console.log(err)
                if (err?.code === "failedStoreCode") {
                    res.status(403).json({
                        "error": {
                            "message": "Failed to register new account.",
                            "exception": err.code
                        }
                    })
                } else if (err.code === "emailRegistered") {
                    res.status(403).json({
                        "error": {
                            "code": err.code,
                            "message": "Email address is already registered."
                        }
                    })
                } else {
                    res.status(403).json({
                        "error": {
                            "message": "Failed to register new account.",
                            "exception": undefined
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
}


exports.confirmEmail = (req, res) => {
    const json = req.query
    const props = ["code"]
    if (checkProperties(props, json)) {
        authModel.confirmEmail(json.code)
            .then(status => {
                res.json({
                    "success": {
                        "message": "Email confirmed successfully."
                    }
                })
            })
            .catch(err => {
                res.status(403).json({
                    "error": {
                        "message": "Failed to confirm your email.",
                        "exception": err
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
}
// next do resend and forgot password
exports.resendEmailConfirmation = (req, res) => {
    const json = req.body
    const props = ["email"]
    if (checkProperties(props, json)) {
        authModel.resendConfirmationEmail(json.email)
            .then(message => {
                res.json({
                    "success": {
                        "message": message
                    }
                })
            })
            .catch(err => {
                console.log(err)
                if (err.code == "resendInterval") {
                    res.status(403).json({
                        "error": {
                            "code": "resendInterval",
                            "message": "Failed to resend your email confirmation code.",
                            "exception": err.msg
                        }
                    })
                } else if (err.code == "dbError") {
                    res.status(403).json({
                        "error": {
                            "message": "Failed to resend your email confirmation code.",
                            "exception": "Internal error"
                        }
                    })
                } else if (err.code == "emailNotFound") {
                    res.status(403).json({
                        "error": {
                            "message": "Failed to resend your email confirmation code..",
                            "exception": err.msg
                        }
                    })
                } else {
                    res.status(403).json({
                        "error": {
                            "message": "Failed to resend your email confirmation code.",
                            "exception": undefined
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
}

exports.forgotPassword = (req, res) => {
    const json = req.body
    const props = ["email"]
    if (checkProperties(props, json)) {
        authModel.forgotPassword(json.email)
            .then(message => {
                res.json({
                    "success": {
                        "message": message
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(403).json({
                    "error": {
                        "message": "Failed to send new password.",
                        "exception": err.msg
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
}

exports.resetPassword = (req, res) => {
    const json = req.body
    const props = ["code", "password"]
    if (checkProperties(props, json)) {
        authModel.resetPassword(json.code, json.password)
        .then(message => {
            res.json({
                "success": {
                    "message": message
                }
            })
        })
        .catch(err => {
            console.log(err)
                res.status(403).json({
                    "error": {
                        "message": "Failed to set new password.",
                        "exception": err.msg
                    }
                })
        })
    } else {
        res.status(400).json({ error: { message: "Missing properties." } })
    }
}