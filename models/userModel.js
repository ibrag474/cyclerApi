const db = require('../utils/db/db')

exports.getUserCountInArea = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT count(id) AS users_in_area FROM users \
            WHERE CAST(ST_DistanceSphere(ST_MakePoint(user_lon, user_lat),ST_MakePoint($1, $2)) AS int) <= 100000",
            [data.lon, data.lat]
        )
            .then(({ rows }) => {
                resolve(rows[0])
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getUserPublicProfile = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT u.name, u.surname, u.about, u.city, u.gender, u.birthdate, u.reg_date, \
            parts.participated, rides.created_rides FROM users u LEFT JOIN ( \
                SELECT user_id, COALESCE(COUNT(*), 0) AS participated FROM ride_participants WHERE user_id = $1 \
                GROUP BY (user_id)) parts ON parts.user_id = u.id \
            LEFT JOIN (SELECT user_id, COALESCE(COUNT(*), 0) AS created_rides FROM rides r WHERE user_id = $1 \
                GROUP BY r.user_id) rides ON rides.user_id = u.id WHERE u.id = $1",
            [data.userid]
        )
            .then(({ rows, rowCount }) => {
                if (rowCount == 1) {
                    resolve(rows[0])
                } else {
                    reject({
                        code: "UserNotFound"
                    })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getPreferences = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = {
            text: "SELECT prefs FROM user_settings WHERE user_id = $1",
            values: [data.userid]
        }

        db.runQueryAsync(query)
            .then(res => {
                if (res.rowCount == 0) {
                    const defaultNewRideNotifSetting = {
                        newRideNotif: {
                            bikeType: null,
                            groupType: null,
                            maxStartDist: 100,
                            avgSpdLow: null,
                            avgSpdHigh: null,
                            preferedDistLow: null,
                            preferedDistHigh: null,
                            rideTimeLow: null,
                            rideTimeHigh: null,
                            rideDateLow: null,
                            rideDateHigh: null,
                            wattsKgLow: null,
                            wattsKgHigh: null,
                        }
                    }
                    db.runQueryWithValuesAsync(
                        "INSERT INTO user_settings (user_id, prefs) VALUES($1, $2) \
                        RETURNING prefs",
                        [data.userid, defaultNewRideNotifSetting])
                        .then(res => {
                            resolve(res.rows[0].prefs)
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
                    const query = {
                        text: "INSERT INTO strava_tokens (userid, access_token, refresh_token, athlete_id, expires_at) \
                        VALUES ($1, $2, $3, $4, $5)",
                        values: [data.user.userid, response.access_token, response.refresh_token, response.athlete.id, response.expires_at]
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

exports.deleteAccount = async (user) => {
    const { deleteObjects } = require('../utils/aws')
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync("SELECT id FROM rides WHERE user_id = $1", [user.userid])
            .then(({ rows }) => {
                const rideIds = rows.map(r => r.id)
                let mapObjects = []
                rideIds.forEach(id => {
                    mapObjects.push(
                        `${process.env.map_thumb_obj_key}minified\\${id}.png`,
                        `${process.env.map_thumb_obj_key}${id}.png`
                    )
                })
                const queries = [
                    {
                        text: "DELETE FROM user_settings WHERE user_id = $1",
                        values: [user.userid]
                    },
                    {
                        text: "DELETE FROM ride_participants WHERE user_id = $1",
                        values: [user.userid]
                    },
                    {
                        text: "DELETE FROM ride_participants WHERE ride_id IN (SELECT unnest($1::text[]))",
                        values: [rideIds]
                    },
                    {
                        text: "DELETE FROM rides WHERE user_id = $1",
                        values: [user.userid]
                    },
                    {
                        text: "DELETE FROM ride_comments WHERE ride_id IN (SELECT unnest($1::text[])) \
                        OR user_id = $2",
                        values: [rideIds, user.userid]
                    },
                    {
                        text: "DELETE FROM strava_tokens WHERE userid = $1",
                        values: [user.userid]
                    },
                    {
                        text: "DELETE FROM device_auth_tokens WHERE userid = $1",
                        values: [user.userid]
                    },
                    {
                        text: "DELETE FROM push_tokens WHERE userid = $1",
                        values: [user.userid]
                    },
                    {
                        text: "INSERT INTO account_deletion_queue (userid, initiated_at) \
                        VALUES($1, NOW())",
                        values: [user.userid]
                    }
                ]
                db.runTransactionsAsync(queries)
                    .then(res => {
                        if (res[3].rowCount > 0)
                            deleteObjects(mapObjects)
                        resolve()
                    })
                    .catch(err => {
                        reject(err)
                    })
            })
    })
    return result
}