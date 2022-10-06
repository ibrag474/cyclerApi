const db = require('../../utils/db/db')
const { generateId } = require('../../utils/genId')
const { uploadMap, uploadFreeRideMap } = require('../../utils/StaticMapImage')
const { deleteObjects } = require('../../utils/aws')

exports.postChallenge = async (data) => {
    let result = await new Promise((resolve, reject) => {
        function insertToDb(trackpoints) {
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

        db.runQueryWithValuesAsync(
            "SELECT type FROM organization_participants WHERE user_id = $1 AND organization_id = $2 AND type = 1",
            [data.user.userid, data.organization_id]
        )
            .then(({ rowCount }) => {
                if (rowCount == 1) {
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
                    data.newRideId = generateId(11)

                    if (data.source == "free") {
                        trackpoints = [data.start_lat, data.start_lon, data.start_lat, data.start_lon]
                        console.log(trackpoints)
                        uploadFreeRideMap(data.newRideId, trackpoints, [data.start_lat, data.start_lon])
                            .then(() => {
                                insertToDb(trackpoints)
                            })
                            .catch(err => {
                                reject({ code: "mapUploadErr", msg: "Failed to upload map.", exception: err })
                            })
                    } else {
                        uploadMap(data.newRideId, trackpoints, [data.start_lat, data.start_lon], data.source === "strava")
                            .then(() => {
                                insertToDb(trackpoints)
                            })
                            .catch(err => {
                                reject({ code: "mapUploadErr", msg: "Failed to upload map.", exception: err })
                            })
                    }
                } else {
                    reject({ code: "notAdmin", msg: "You do not have rights to create challenges." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}