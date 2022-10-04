const db = require('../../utils/db/db')

exports.postRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const calcDistance = require('../../utils/haversine').haversine
        let trackpoints = []
        trackpoints = data.trackpoints.map(p => Number.parseFloat(p).toFixed(5))
        if (!data.start_lat && !data.start_lon) {
            data.start_lat = trackpoints[0]
            data.start_lon = trackpoints[1]
        }
        if (data.title.length == 0) {
            reject({ code: "noTitleErr", msg: "Untitled challenges are prohibited!" })
            return
        }
        if (calcDistance(data.lat, data.lon, data.start_lat, data.start_lon) <= 100000) {
            data.newRideId = generateId(11)
            function insertToDb() {
                const queries = [
                    {
                        text: "INSERT INTO rides (id, user_id, avg_speed, distance, duration, group_type,\
                    bike_type, date, title, comment, start_lat, start_lon, trackpoints, post_date, source, source_url, \
                    watts_kg, visibility, participant_limit, highlight, difficulty, ride_type, organization_id) \
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW() AT TIME ZONE 'UTC', $14, $15, $16, $17, $18, $19, $20, $21, $22)",
                        values: [
                            data.newRideId, data.user.userid, data.avg_speed, data.distance,
                            data.duration, data.group_type.toUpperCase(), data.bike_type.toLowerCase(), data.date,
                            data.title, data.comment, data.start_lat, data.start_lon, trackpoints, data.source,
                            data.source_url, data.watts_kg, data.visibility, data.participant_limit,
                            data.user.permissions.includes("highlight_ride"), data.difficulty, data.ride_type,
                            data.organization_id
                        ]
                    },
                    {
                        text: "INSERT INTO ride_participants (user_id, ride_id, status, mute_disqus) \
                        VALUES ($1, $2, $3, $4)",
                        values: [data.user.userid, data.newRideId, 'p', false]
                    }
                ]
                db.runTransactionsAsync(queries)
                    .then(() => {
                        resolve({ newRideId: data.newRideId })
                    })
                    .catch(err => {
                        deleteObjects([
                            `${process.env.map_thumb_obj_key}minified\\${data.newRideId}.png`,
                            `${process.env.map_thumb_obj_key}${data.newRideId}.png`,
                        ])
                        reject(err)
                    })
            }
            if (data.source == "free") {
                trackpoints = [data.start_lat, data.start_lon, data.start_lat, data.start_lon]
                uploadFreeRideMap(data.newRideId, trackpoints, [data.start_lat, data.start_lon])
                    .then(() => {
                        insertToDb()
                    })
                    .catch(err => {
                        console.error(err)
                        reject({ code: "mapUploadErr", msg: "Failed to upload map." })
                    })
            } else {
                uploadMap(data.newRideId, trackpoints, [data.start_lat, data.start_lon], data.source === "strava")
                    .then(() => {
                        insertToDb()
                    })
                    .catch(err => {
                        console.error(err)
                        reject({ code: "mapUploadErr", msg: "Failed to upload map." })
                    })
            }
        } else {
            reject({ code: "startTooFar", msg: "You can only create rides in 100km radius around you." })
        }
    })
    return result
}

exports.editRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        if (data.title.length == 0) {
            reject({ code: "noTitleErr", msg: "Untitled challenges are prohibited!" })
            return
        }
        db.runQueryWithValuesAsync(
            "SELECT date FROM rides WHERE id = $1 AND user_id = $2 AND date > NOW()",
            [data.id, data.user.userid]
        )
            .then(({ rowCount }) => {
                if (rowCount == 1) {
                    const calcDistance = require('../../utils/haversine').haversine
                    const query = {
                        text: "UPDATE rides SET avg_speed=$3, distance=$4, duration=$5,\
                    group_type=$6, bike_type=$7, date=$8, title=$9, comment=$10, start_lat=$11, start_lon=$12, \
                    source=$13, source_url=$14, watts_kg=$15, participant_limit=$16, visibility=$17, difficulty=$18, \
                    ride_type=$19 WHERE id = $1 AND user_id = $2",
                        values: [
                            data.id, data.user.userid, data.avg_speed, data.distance,
                            data.duration, data.group_type.toUpperCase(), data.bike_type.toLowerCase(), data.date,
                            data.title, data.comment, data.start_lat, data.start_lon,
                            data.source, data.source_url, data.watts_kg, data.participant_limit, data.visibility,
                            data.difficulty, data.ride_type
                        ]
                    }
                    db.runQueryAsync(query)
                        .then(({ rowCount }) => {
                            if (rowCount == 1) {
                                resolve()
                            } else {
                                reject("editRide: UPDATE rowCount = 0")
                            }

                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "editPastRideErr", msg: "History cannot be overwritten!" })
                    return
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}