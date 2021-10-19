const jwt = require('jsonwebtoken')

const deviceAuthSecretKey = process.env.jwt_secret_device

exports.signDeviceAuthToken = async (userData, options) => {
    let result = await new Promise(async (resolve, reject) => {
        let _options
        if (options == null)
            _options = { expiresIn: Number(process.env.device_jwt_expires_in) }
        else _options = options
        jwt.sign(userData, deviceAuthSecretKey, _options, (err, token) => {
            if (!err) resolve(token)
            else reject(err)
        })
    })
    return result
}

exports.decodeDeviceAuthToken = (token, callback) => {
    jwt.verify(token, deviceAuthSecretKey, callback)
}

const accessTokenSecretKey = process.env.jwt_secret_access_token

exports.signAccessToken = async (userData) => {
    let result = await new Promise(async (resolve, reject) => {
        let _options = { expiresIn: Number(process.env.access_token_jwt_expires_in) }
        jwt.sign(userData, accessTokenSecretKey, _options, (err, token) => {
            if (!err) resolve(token)
            else reject(err)
        })
    })
    return result
}

exports.decodeAccessToken = (token, callback) => {
    jwt.verify(token, accessTokenSecretKey, callback)
}

const userDataDownloadSecretKey = process.env.jwt_secret_user_data_download

exports.signUserDataDownloadToken = (userData, options, callback) => {
    let _options
    if (options == null)
        _options = { expiresIn: 180 }
    else _options = options
    jwt.sign(userData, userDataDownloadSecretKey, _options, callback)
}

exports.decodeUserDataDownloadToken = async (token, callback) => {
    let result = await new Promise((resolve, reject) => {
        jwt.verify(token, userDataDownloadSecretKey, (err, res) => {
            if (!err) resolve(res)
            else reject(err)
        })
    })
    return result
}