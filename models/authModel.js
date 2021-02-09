const db = require('../utils/db/db')
const pswdHash = require('../utils/hashPswd')
const jwt = require('../utils/jwt/jwt')

const language = {
    lt: 1,
    en: 2,
    ru: 3,
    pl: 4,
    de: 5,
    fr: 6
}

exports.login = async (lang, data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync("SELECT users.userid, users.name, users.role, users_auth.password FROM users \
        FULL OUTER JOIN users_auth ON users_auth.userid = users.userid \
        WHERE users.userid = $1",
            [data.userid])
            .then(res => {
                pswdHash.compare(data.password, res.rows[0].password, (err, match) => {
                    if (match) {
                        jwt.signToken({ userid: res.rows[0].userid, role: res.rows[0].role }, null, (err, token) => {
                            if (!err) {
                                resolve(token)
                            }
                        })
                    } else {
                        reject('Incorrect password. Try again.')
                    }
                })
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.activateAccount = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync("SELECT userid FROM users_auth WHERE password = $1", [data.code])
            .then(res => {
                if (res.rowCount == 1) {
                    pswdHash.hash(data.password, (err, hash) => {
                        if (!err) {
                            db.runQueryWithValuesAsync("UPDATE users_auth SET password = $1 WHERE userid = $2",
                                [hash, res.rows[0].userid])
                                .then(res1 => {
                                    resolve()
                                })
                                .catch(err => {
                                    reject(err)
                                })
                        } else {
                            reject()
                        }
                    })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.createNewAccount = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const code = generateActivationCode(data.userid)
        const queries = [
            {
                text: "INSERT INTO users (userid, name, role) \
                        VALUES ($1, $2, $3)",
                values: [data.userid, data.name, data.role]
            },
            {
                text: "INSERT INTO users_auth (userid, password) \
                        VALUES ($1, $2)",
                values: [data.userid, code]
            }
        ]
        db.runTransactionsAsync(queries)
            .then(res => {
                resolve(`${process.env.domain_name}/cms/activate_account?acc=${code}`)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

function generateActivationCode(userid) {
    const crypto = require('crypto')
    const hash = crypto.createHash('sha256')
        .update(userid.toString() + Date.now())
        .digest('hex')
    return hash
}