const db = require('../utils/db/db')
const { signUserDataDownloadToken, decodeUserDataDownloadToken } = require("../utils/jwt/jwt")

exports.createDataDownloadToken = async (data) => {
    let result = await new Promise((resolve, reject) => {
        signUserDataDownloadToken(
            { userid: data.user.userid },
            { expiresIn: 180 },
            (err, token) => {
                if (!err) {
                    resolve(token);
                } else {
                    reject(err)
                }
            }
        )
    })
    return result
}

exports.getAllUserData = async (token) => {
    let result = await new Promise(async (resolve, reject) => {
        const decodedToken = await decodeUserDataDownloadToken(token).catch(err => reject(err))
        const queries = [
            {
                text: "SELECT name, surname, about, city, \
                    gender, birthdate, phone, email, strava_acc, \
                    acc_type, emergency_phone,reg_date, user_lat, user_lon \
                    FROM users WHERE id = $1",
                values: [decodedToken.userid]
            },
            // add user statistic table when statistic collection start
            {
                text: "SELECT prefs FROM user_settings WHERE user_id = $1",
                values: [decodedToken.userid]
            },
            // add user_roles user_purchases when functions introduced
            {
                text: "SELECT avg_speed, distance, duration, group_type, \
                    bike_type, date, title, comment, start_lat, start_lon, \
                    trackpoints, post_date, source, source_url, watts_kg, \
                    visibility, participant_limit FROM rides WHERE user_id = $1",
                values: [decodedToken.userid]
            },
            {
                text: "SELECT r.title, r.comment, r.post_date, r.date \
                    FROM ride_participants INNER JOIN rides AS r ON r.id = ride_participants.ride_id \
                    WHERE ride_participants.user_id = $1",
                values: [decodedToken.userid]
            },
            {
                text: "SELECT rc.comment, rc.post_date, r.title AS ride_title FROM ride_comments AS rc \
                    INNER JOIN rides AS r ON r.id = rc.ride_id \
                    WHERE rc.user_id = $1",
                values: [decodedToken.userid]
            }
        ]
        const my_user_profile = await db.runQueryAsync(queries[0]).catch(err => reject(err))
        const user_settings = await db.runQueryAsync(queries[1]).catch(err => reject(err))
        const my_rides = await db.runQueryAsync(queries[2]).catch(err => reject(err))
        const rides_participated = await db.runQueryAsync(queries[3]).catch(err => reject(err))
        const my_comments = await db.runQueryAsync(queries[4]).catch(err => reject(err))
    
        const result = {
            user_profile: my_user_profile.rows,
            user_settings: user_settings.rows,
            my_rides: my_rides.rows,
            rides_participated: rides_participated.rows,
            my_comments: my_comments.rows
        }
        resolve(result)
    })
    return result
}