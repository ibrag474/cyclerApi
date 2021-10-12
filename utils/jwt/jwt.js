const jwt = require('jsonwebtoken')

const authSecretKey = process.env.jwt_secret_auth

exports.signAuthToken = (userData, options, callback) => {
    let _options
    if (options == null)
        _options = {expiresIn: Number(process.env.auth_jwt_expires_in)}
    else _options = options
    jwt.sign(userData, authSecretKey, _options, callback)
}

exports.decodeAuthToken = (token, callback) => {
    jwt.verify(token, authSecretKey, callback)
}

const userDataDownloadSecretKey = process.env.jwt_secret_user_data_download

exports.signUserDataDownloadToken = (userData, options, callback) => {
    let _options
    if (options == null)
        _options = {expiresIn: 180}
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