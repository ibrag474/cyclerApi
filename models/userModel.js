const db = require('../utils/db/db')

exports.getPreferences = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = {
            text: "SELECT prefs FROM user_settings WHERE user_id = $1",
            values: [data.userid]
        }

        db.runQueryAsync(query)
            .then(res => {
                //remove this check in 2021.07.31
                if (res.rowCount == 0) {
                    db.runQueryWithValuesAsync("INSERT INTO user_settings (user_id) VALUES($1)",
                        [data.userid])
                        .then(() => {
                            resolve({})
                        })
                        .catch(err => {
                            console.log(err)
                        })
                } else {
                    resolve(res.rows[0].prefs)
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getNewRideNotifPrefs = async () => {
    let result = await new Promise((resolve, reject) => {
        const query = {
            text: "SELECT user_id, users.user_lat, users.user_lon, prefs->'newRideNotif' AS ride_params \
            FROM user_settings LEFT JOIN users ON user_settings.user_id = users.id \
            WHERE (prefs->>'pushNewRides')::boolean is true AND prefs->>'newRideNotif' != '{}'",
            values: []
        }

        db.runQueryAsync(query)
            .then(res => {
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getMultipleUserPreferences = async (data) => {
    let result = await new Promise((resolve, reject) => {
        let params = []
        data.userIds.forEach((u, index) => {
            params.push('$' + index + 1)
        })
        const query = {
            text: "SELECT user_id, prefs FROM user_settings WHERE user_id IN (" + params.join(',') + ")",
            values: data.userIds
        }

        db.runQueryAsync(query)
            .then(res => {
                resolve(res.rows)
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

exports.connectToStrava = async (data) => {
    const { getStravaToken } = require('../utils/strava')
    let result = await new Promise((resolve, reject) => {
        if (data.scope === "read,read_all") {
            getStravaToken(data.code)
                .then(response => {
                    const expiresAt = response.expires_at * 1000
                    const query = {
                        text: "INSERT INTO strava_tokens (userid, access_token, refresh_token, athlete_id, expires_at) \
                        VALUES ($1, $2, $3, $4, $5)",
                        values: [data.user.userid, response.access_token, response.refresh_token, response.athlete.id, expiresAt]
                    }
                    db.runQueryAsync(query)
                        .then(res => {
                            resolve()
                        })
                        .catch(err => {
                            console.log(err)
                            reject(err)
                        })
                })
        } else {
            reject("Insufficient rights granted.")
        }
    })
    return result
}

//GDPR
exports.getAllUserData = async (data) => {
    const queries = [
        {
            text: "SELECT name, surname, about, city, \
                gender, birthdate, phone, email, strava_acc, \
                acc_type, emergency_phone,reg_date, user_lat, user_lon \
                FROM users WHERE id = $1",
            values: [data.user.userid]
        },
        // add user statistic table when statistic collection start
        {
            text: "SELECT prefs FROM user_settings WHERE user_id = $1",
            values: [data.user.userid]
        },
        // add user_roles user_purchases when functions introduced
        {
            text: "SELECT avg_speed, distance, duration, group_type, \
                bike_type, date, title, comment, start_lat, start_lon, \
                trackpoints, post_date, source, source_url, watts_kg, \
                visibility, participant_limit FROM rides WHERE user_id = $1",
            values: [data.user.userid]
        },
        {
            text: "SELECT r.title, r.comment, r.post_date, r.date \
                FROM ride_participants INNER JOIN rides AS r ON r.id = ride_participants.ride_id \
                WHERE ride_participants.user_id = $1",
            values: [data.user.userid]
        },
        {
            text: "SELECT rc.comment, rc.post_date, r.title AS ride_title FROM ride_comments AS rc \
                INNER JOIN rides AS r ON r.id = rc.ride_id \
                WHERE rc.user_id = $1",
            values: [data.user.userid]
        }
    ]
    const my_user_profile = await db.runQueryAsync(queries[0])
    const user_settings = await db.runQueryAsync(queries[1])
    const my_rides = await db.runQueryAsync(queries[2])
    const rides_participated = await db.runQueryAsync(queries[3])
    const my_comments = await db.runQueryAsync(queries[4])

    const result = {
        user_profile: my_user_profile.rows,
        user_settings: user_settings.rows,
        my_rides: my_rides.rows,
        rides_participated: rides_participated.rows,
        my_comments: my_comments.rows
    }
    return result
}