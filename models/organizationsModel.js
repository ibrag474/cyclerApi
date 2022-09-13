const db = require('../utils/db/db')
const { signGenericToken, decodeGenericToken } = require("../utils/jwt/jwt")

exports.createInvite = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT type FROM organization_participants WHERE user_id = $1 AND organization_id = $2 AND type = 1",
            [data.user.userid, data.organization_id]
        )
            .then(({ rowCount }) => {
                if (rowCount == 1) {
                    signGenericToken({ organization_id: data.organization_id })
                        .then(token => {
                            resolve(
                                `${process.env.protocol}://${process.env.domain}/organizations/`
                                + `join?t=${token}`
                            )
                        })
                        .catch(err => {
                            reject({ code: "inviteGenError", exception: err })
                        })
                } else {
                    reject({ code: "notAdmin", msg: "You do not have rights to invite." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.join = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        const decodedToken = await decodeGenericToken(data.t).catch(err => reject(err))
        db.runQueryWithValuesAsync(
            "INSERT INTO organization_participants (user_id, organization_id, type) \
            VALUES ($1, $2, 0)",
            [data.user.userid, decodedToken.organization_id]
        )
            .then(({ rowCount }) => {
                if (rowCount == 1) {
                    resolve()
                } else {
                    reject({ code: "notJoined" })
                }
            })
            .catch(err => {
                if (err.code == "23505") {
                    reject({ code: "notJoined" })
                } else {
                    reject(err)
                }
            })
    })
    return result
}