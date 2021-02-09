const bcrypt = require('bcrypt')

exports.hash = (pswd, callback) => {
    bcrypt.hash(pswd, 10, (err, hash) => {
        if (!err) {
            callback(null, hash)
        } else callback(err, null)
    })
}

exports.compare = (pswd1, hashedpswd, callback) => {
    bcrypt.compare(pswd1, hashedpswd, function(err, match) {
        if (!err) {
            callback(null, match)
        } else callback(err, null)
    })
}