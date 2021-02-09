const jwt = require('jsonwebtoken')

const secretKey = process.env.jwt_secret

exports.signToken = (userData, options, callback) => {
    let _options
    if (options == null)
        _options = {expiresIn: Number(process.env.jwt_expires_in)}
    else _options = options
    jwt.sign(userData, secretKey, _options, callback)
}

exports.decodeToken = (token, callback) => {
    jwt.verify(token, secretKey, callback)
}
