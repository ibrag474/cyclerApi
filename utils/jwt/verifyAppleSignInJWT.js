const jwt = require('jsonwebtoken')
const fetch = require('node-fetch')

function TokenIsNotProvidedException(value) {
    this.value = value;
    this.message = 'is not a valid token.';
    this.toString = function () {
        return this.value + this.message;
    };
}

async function getKey(header, callback) {
    const response = await fetch('https://appleid.apple.com/auth/keys', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    })
    if (response.ok) {
        const { keys } = await response.json()
        const key = keys.find(k => k.kid == header.kid)
        if (key !== undefined) {
            callback(null, key)
        } else {
            callback("No matching public key found.", null)
        }
    } else {
        callback("Failed to get public keys for Apple.", null)
    }

}

exports.verifyAppleIDToken = async (token) => {
    const promise = await new Promise(async (resolve, reject) => {
        jwt.verify(
            token,
            getKey,
            {
                audience: process.env.apple_sign_in_client_id,
                iss: "https://appleid.apple.com"
            },
            (err, decoded) => {
                if (!err) {
                    resolve(decoded)
                } else {
                    reject(err)
                }
            })
    })
    return promise
}