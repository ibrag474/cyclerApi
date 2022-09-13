const jwt = require('jsonwebtoken')


exports.signDeviceAuthToken = async (userData, options) => {
    let result = await new Promise(async (resolve, reject) => {
        const deviceAuthSecretKey = process.env.jwt_secret_device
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
    const deviceAuthSecretKey = process.env.jwt_secret_device
    jwt.verify(token, deviceAuthSecretKey, callback)
}


exports.signAccessToken = async (userData) => {
    const accessTokenSecretKey = process.env.jwt_secret_access_token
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
    const accessTokenSecretKey = process.env.jwt_secret_access_token
    jwt.verify(token, accessTokenSecretKey, callback)
}


exports.signUserDataDownloadToken = (userData, options, callback) => {
    const userDataDownloadSecretKey = process.env.jwt_secret_user_data_download
    let _options
    if (options == null)
        _options = { expiresIn: 180 }
    else _options = options
    jwt.sign(userData, userDataDownloadSecretKey, _options, callback)
}

exports.decodeUserDataDownloadToken = async (token) => {
    let result = await new Promise((resolve, reject) => {
        const userDataDownloadSecretKey = process.env.jwt_secret_user_data_download
        jwt.verify(token, userDataDownloadSecretKey, (err, res) => {
            if (!err) resolve(res)
            else reject(err)
        })
    })
    return result
}

exports.signGenericToken = async (data, options) => {
    let result = await new Promise(async (resolve, reject) => {
        const secret = process.env.jwt_secret_generic_token
        let _options
        if (options == null)
            _options = { expiresIn: 604800 }
        else _options = options
        console.log(_options)
        jwt.sign(data, secret, _options, (err, token) => {
            if (!err) resolve(token)
            else reject(err)
        })
    })
    return result
}

exports.decodeGenericToken = async (token) => {
    let result = await new Promise((resolve, reject) => {
        const secret = process.env.jwt_secret_generic_token
        jwt.verify(token, secret, (err, res) => {
            if (!err) resolve(res)
            else reject(err)
        })
    })
    return result
}