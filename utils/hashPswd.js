const bcrypt = require('bcrypt')

exports.hash = async (pswd) => {
    const promise = await new Promise((resolve, reject) => {
        bcrypt.hash(pswd, 10)
            .then(hash => {
                resolve(hash)
            })
            .catch(err => {
                console.log(err)
                reject(err)
            })
    })
    return promise
}

exports.compare = async (pswd1, hashedpswd) => {
    const promise = await new Promise((resolve, reject) => {
        bcrypt.compare(pswd1, hashedpswd)
        .then(match => {
            resolve(match)
        })
        .catch(err => {
            console.log(err)
            reject(err)
        })
    })
    return promise
}