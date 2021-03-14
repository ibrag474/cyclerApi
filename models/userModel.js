const db = require('../utils/db/db')

exports.getPreferences = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = {
            text: "SELECT prefs FROM user_settings WHERE user_id = $1",
            values: [data.userid]
        }

        db.runQueryAsync(query)
            .then(res => {
                resolve(res.rows[0].prefs)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.updatePreferences = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = {
            text: "UPDATE user_settings SET prefs = $1::jsonb WHERE user_id = $2",
            values: [JSON.stringify(data.prefs), data.user.userid]
        }

        db.runQueryAsync(query)
            .then(res => {
                resolve()
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}