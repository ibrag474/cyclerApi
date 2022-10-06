const jwt = require('jsonwebtoken')
const jwksClient = require('jwks-rsa');

const client = jwksClient({
    jwksUri: 'https://appleid.apple.com/auth/keys'
});

function getKey(header, callback) {
    client.getSigningKey(header.kid, function (err, key) {
        var signingKey = key.publicKey || key.rsaPublicKey;
        callback(null, signingKey);
    })
}

exports.verifyAppleIDToken = async (token) => {
    const promise = await new Promise(async (resolve, reject) => {
        jwt.verify(
            token,
            getKey,
            {
                algorithms: ["RS256"],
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