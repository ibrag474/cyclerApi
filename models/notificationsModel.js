const db = require('../utils/db/db')

exports.registerPushToken = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            'INSERT INTO push_tokens (userid, token, device_id) \
            VALUES ($1, $2, $3) ON CONFLICT ON CONSTRAINT push_tokens_pkey \
            DO UPDATE SET device_id = $3 \
            WHERE push_tokens.userid = $1 AND push_tokens.token = $2',
            [data.user.userid, data.pushToken, data.user.id])
            .then(res => {
                resolve()
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.unregisterPushToken = async token => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            'DELETE FROM push_tokens WHERE token = $1',
            [token])
            .then(res => {
                resolve()
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getPushTokens = async (userids) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            'SELECT userid, token FROM push_tokens WHERE userid = ANY($1)',
            [userids])
            .then(res => {
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getRideNotificationsAmount = async (userid) => {
    let promise = await new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
        "SELECT COUNT(*) AS amount FROM notifications \
        WHERE date BETWEEN NOW() - INTERVAL '24 HOURS' \
        AND NOW() AND userid = $1 AND type = 1",
        [userid])
        .then(({ rows }) => {
            resolve(rows[0].amount)
        })
        .catch(err => {
            reject(err)
        })
    })
    return promise
}