const db = require('../../utils/db/db')
const { generateId } = require('../../utils/genId')
const { uploadMap, uploadFreeRideMap } = require('../../utils/StaticMapImage')
const { getObjectSignedUrl, deleteObjects } = require('../../utils/aws')
const { sendNotifications } = require('../../utils/notifications/pushNotifications')
const updateRideViews = require('../../utils/rideViewCount')

exports.nearbyRides = async (data) => {
    let result = await new Promise((resolve, reject) => {
        data.range = data.range == undefined ? 0 : data.range
        const query = {
            text: "SELECT rides.id, rides.user_id, avg_speed, distance, duration, group_type, bike_type, source, \
            date, title, start_lat, start_lon, participant_limit, COUNT(ride_participants.status) AS participants, \
            CONCAT(users.name, ' ', users.surname) AS author, highlight, difficulty, ride_type, \
            (SELECT 1 AS member FROM ride_participants WHERE user_id = $4 AND ride_id = rides.id), \
            (SELECT COUNT(*) as author_rides FROM rides ra WHERE ra.user_id = rides.user_id), \
            (SELECT COUNT(*) as views FROM ride_views rv WHERE rv.ride_id = rides.id), \
            CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) AS from_me \
            FROM rides LEFT JOIN ride_participants ON ride_participants.ride_id = rides.id \
            LEFT JOIN users ON users.id = rides.user_id \
            WHERE CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) <= $3 \
            AND visibility = 'a' AND organization_id IS NULL AND date >= (NOW() - INTERVAL '15 min') AT TIME ZONE 'UTC' \
            AND $4 NOT IN(SELECT user_id FROM ride_participants WHERE ride_id = rides.id)",
            values: [data.lon, data.lat, data.from_me, data.user.userid, data.range]
        }

        if (data.hasOwnProperty("group_type")) {
            query.text += ` AND group_type = $${query.values.length + 1}`
            query.values.push(data.group_type.toUpperCase())
        }
        if (data.hasOwnProperty("avg_spd_min") && data.hasOwnProperty("avg_spd_max")) {
            query.text += ` AND avg_speed BETWEEN $${query.values.length + 1} AND $${query.values.length + 2}`
            query.values.push(data.avg_spd_min, data.avg_spd_max)
        }
        if (data.hasOwnProperty("dist_min") && data.hasOwnProperty("dist_max")) {
            query.text += ` AND distance BETWEEN $${query.values.length + 1} AND $${query.values.length + 2}`
            query.values.push(data.dist_min, data.dist_max)
        }
        if (data.hasOwnProperty("bike_type")) {
            query.text += ` AND bike_type = $${query.values.length + 1}`
            query.values.push(data.bike_type.toLowerCase())
        }
        if (data.hasOwnProperty("date_min") && data.hasOwnProperty("date_max")) {
            query.text += ` AND date BETWEEN  $${query.values.length + 1} AND $${query.values.length + 2}`
            query.values.push(data.date_min, data.date_max)
        }
        if (data.hasOwnProperty("time_min") && data.hasOwnProperty("time_max")) {
            query.text += ` AND extract(hour from date) BETWEEN $${query.values.length + 1} AND $${query.values.length + 2}`
            query.values.push(data.time_min, data.time_max)
        }
        if (data.hasOwnProperty("watts_kg_min") && data.hasOwnProperty("watts_kg_max")) {
            query.text += ` AND watts_kg BETWEEN $${query.values.length + 1} AND $${query.values.length + 2}`
            query.values.push(data.watts_kg_min, data.watts_kg_max)
        }
        /*if (data.hasOwnProperty("visibility")) {
            query.text += ` AND visibility = $${query.values.length + 1} `
            query.values.push(data.visibility)
        }*/

        query.text += " GROUP BY (rides.id, ride_participants.ride_id, users.name, users,surname) \
            HAVING COUNT(ride_participants.status) < participant_limit ORDER BY date ASC LIMIT 10 OFFSET $5"

        db.runQueryAsync(query)
            .then(res => {
                //res.rows = res.rows.filter(r => r.user_id != data.user.userid)
                res.rows = res.rows.map(r => {
                    r.mapImg = getObjectSignedUrl(`${process.env.map_thumb_obj_key}minified\\${r.id}.png`)
                    r.member ? r.member = true : delete r.member
                    return r
                })
                db.runQueryWithValuesAsync(
                    "UPDATE users SET user_lat = $1, user_lon = $2 WHERE id = $3",
                    [parseFloat(data.lat).toFixed(3), parseFloat(data.lon).toFixed(3), data.user.userid]
                )
                updateRideViews(res.rows.map(r => r.id), data.user.userid)
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getOrganizationRides = async (data) => {
    let result = await new Promise((resolve, reject) => {
        data.range = data.range == undefined ? 0 : data.range
        const query = {
            text: "SELECT rides.id, rides.user_id, avg_speed, distance, duration, group_type, bike_type, source, \
            date, title, start_lat, start_lon, participant_limit, COUNT(ride_participants.status) AS participants, \
            CONCAT(users.name, ' ', users.surname) AS author, highlight, difficulty, ride_type, \
            (SELECT 1 AS member FROM ride_participants WHERE user_id = $3 AND ride_id = rides.id), \
            (SELECT COUNT(*) as author_rides FROM rides ra WHERE ra.user_id = rides.user_id), \
            (SELECT COUNT(*) as views FROM ride_views rv WHERE rv.ride_id = rides.id), \
            CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) AS from_me \
            FROM rides LEFT JOIN ride_participants ON ride_participants.ride_id = rides.id \
            LEFT JOIN users ON users.id = rides.user_id \
            INNER JOIN organization_participants op ON op.organization_id = rides.organization_id AND op.user_id = $3 \
            WHERE visibility = 'a' AND rides.organization_id = $5 AND date >= (NOW() - INTERVAL '15 min') AT TIME ZONE 'UTC' \
            AND $3 NOT IN(SELECT user_id FROM ride_participants WHERE ride_id = rides.id)",
            values: [data.lon, data.lat, data.user.userid, data.range, data.organizationId]
        }
        query.text += " GROUP BY (rides.id, ride_participants.ride_id, users.name, users,surname) \
            HAVING COUNT(ride_participants.status) < participant_limit ORDER BY date ASC LIMIT 10 OFFSET $4"
        db.runQueryAsync(query)
            .then(res => {
                res.rows = res.rows.map(r => {
                    r.mapImg = getObjectSignedUrl(`${process.env.map_thumb_obj_key}minified\\${r.id}.png`)
                    r.member ? r.member = true : delete r.member
                    return r
                })
                db.runQueryWithValuesAsync(
                    "UPDATE users SET user_lat = $1, user_lon = $2 WHERE id = $3",
                    [parseFloat(data.lat).toFixed(3), parseFloat(data.lon).toFixed(3), data.user.userid]
                )
                updateRideViews(res.rows.map(r => r.id), data.user.userid)
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = [
            {
                text: "SELECT r.id, r.user_id, r.avg_speed, r.distance, r.duration, r.group_type, r.bike_type, \
                    r.date, r.title, r.comment, r.start_lat, r.start_lon, r.trackpoints, r.source, r.source_url, \
                    r.visibility, r.difficulty, r.ride_type, r.participant_limit, ride_participants.status, \
                    CONCAT(users.name, ' ', users.surname) AS author, r.watts_kg, \
                    (SELECT COUNT(*) as author_rides FROM rides ra WHERE ra.user_id = r.user_id), \
                    CAST(ST_DistanceSphere(ST_MakePoint(r.start_lon, r.start_lat),ST_MakePoint($1, $2)) AS int) AS from_me \
                    FROM rides r \
                    LEFT JOIN ride_participants ON ride_participants.user_id = $4 AND ride_participants.ride_id = $3 \
                    LEFT JOIN users ON users.id = r.user_id \
                    WHERE r.id = $3 GROUP BY (r.id, ride_participants.status, users.id)",
                values: [data.lon, data.lat, data.id, data.user.userid]
            },
            {
                text: "SELECT u.id, u.name, u.surname, COUNT(r.id) AS created_rides FROM ride_participants AS rp \
                LEFT JOIN users AS u ON rp.user_id = u.id \
                LEFT JOIN rides AS r ON u.id = r.user_id \
                WHERE ride_id = $1 GROUP BY(u.id)",
                values: [data.id]
            }
        ]
        //Will need to remove particpants list and leave participants number only
        db.runQueryAsync(query[0])
            .then(ride => {
                if (ride.rows[0].status == null) ride.rows[0].status = 'n'
                if (ride.rows[0].user_id === data.user.userid) ride.rows[0].editable = true
                db.runQueryAsync(query[1])
                    .then(rp => {
                        ride.rows[0].participants = rp.rows
                        ride.rows[0].mapImg = getObjectSignedUrl(
                            ride.rows[0].source === "gpx" ?
                                `${process.env.map_thumb_obj_key}${ride.rows[0].id}.png`
                                :
                                `${process.env.map_thumb_obj_key}minified\\${ride.rows[0].id}.png`
                        )
                        resolve(ride.rows[0])
                    })
                    .catch(err => {
                        reject(err)
                    })
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getRideParticipants = async (data) => {
    let result = await new Promise((resolve, reject) => {
        let columns = "u.id, u.name, u.surname"
        if (data.user.permissions.includes("download_ride_participants"))
            columns += ", u.email"
        db.runQueryWithValuesAsync(
            "SELECT " + columns + " FROM ride_participants rp \
            INNER JOIN rides r ON r.id = $1 \
            INNER JOIN users u ON u.id = rp.user_id \
            WHERE rp.ride_id = $1",
            [data.id]
        )
            .then(({ rows }) => {
                resolve(rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getRideGpx = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT trackpoints FROM rides WHERE id = $1 AND visibility = 'a'",
            [data.id]
        )
            .then(({ rows, rowCount }) => {
                if (rowCount == 1) {
                    const generateGpxString = require("../../utils/generateGpx")
                    const gpxString = generateGpxString(rows[0].trackpoints)
                    resolve(gpxString)
                } else {
                    reject({ code: "notFound" })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getStravaRide = async (data) => {
    const { getStravaAthleteRouteGpx, refreshStravaToken } = require('../../utils/strava')
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT access_token, refresh_token, expires_at, athlete_id FROM strava_tokens \
            WHERE userid = $1",
            [data.user.userid]
        )
            .then(token => {
                function loadRide(access_token) {
                    getStravaAthleteRouteGpx(data.id, access_token)
                        .then(response => {
                            resolve(response)
                        })
                }
                if (token.rowCount == 1) {
                    if (Math.floor(Date.now() / 1000) < token.rows[0].expires_at) {
                        loadRide(token.rows[0].access_token)
                    } else {
                        refreshStravaToken(token.rows[0].refresh_token)
                            .then(response => {
                                db.runQueryWithValuesAsync(
                                    "UPDATE strava_tokens SET access_token = $1, refresh_token = $2, expires_at = $3 \
                                    WHERE userid = $4",
                                    [response.access_token, response.refresh_token, response.expires_at, data.user.userid]
                                )
                                    .then(() => {
                                        loadRide(response.access_token)
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            })
                    }
                } else {
                    reject({ code: "strvNotConn", msg: "Strava account is not connected" })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getMyRides = async (data) => {
    let result = await new Promise((resolve, reject) => {
        let dateFilter = " AND date >= (NOW() - INTERVAL '15 min') AT TIME ZONE 'UTC'", ordering = "ASC"
        if (data.pastRides) {
            dateFilter = ""
            ordering = "DESC"
        }
        const query = {
            text: "SELECT rides.id, rides.user_id, avg_speed, distance, duration, group_type, bike_type, source, \
                date, title, comment, start_lat, start_lon, COUNT(ride_participants.status) AS participants, \
                difficulty, ride_type, \
                (SELECT 1 AS member FROM ride_participants WHERE user_id = $3 AND ride_id = rides.id), \
                (SELECT COUNT(*) as views FROM ride_views rv WHERE rv.ride_id = rides.id), \
                CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) AS from_me, \
                CONCAT(users.name, ' ', users.surname) AS author \
                FROM rides LEFT JOIN ride_participants ON ride_participants.ride_id = rides.id \
                LEFT JOIN users ON users.id = rides.user_id \
                WHERE (rides.user_id = $3 OR rides.id IN (SELECT ride_id FROM ride_participants WHERE user_id = $3)) \
                " + dateFilter,
            values: [data.lon, data.lat, data.user.userid, data.range]
        }
        if (data.organizationId !== undefined && data.organizationId !== "0") {
            query.text += " AND organization_id = $5"
            query.values.push(data.organizationId)
        } else {
            query.text += " AND organization_id IS NULL"
        }
        query.text += " GROUP BY (rides.id, ride_participants.ride_id, users.name, users.surname) \
            ORDER BY date " + ordering + " LIMIT 10 OFFSET $4"
        db.runQueryAsync(query)
            .then(res => {
                res.rows = res.rows.map(r => {
                    r.mapImg = getObjectSignedUrl(`${process.env.map_thumb_obj_key}minified\\${r.id}.png`)
                    r.member ? r.member = true : delete r.member
                    return r
                })
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getMyStravaRides = async (user) => {
    const { getStravaAthleteRoutes, refreshStravaToken } = require('../../utils/strava')
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT access_token, refresh_token, expires_at, athlete_id FROM strava_tokens \
            WHERE userid = $1",
            [user.userid]
        )
            .then(token => {
                function deleteStravaToken() {
                    db.runQueryWithValuesAsync(
                        "DELETE FROM strava_tokens WHERE userid = $1",
                        [user.userid]
                    ).then(rows => {
                        if (rows.rowCount == 1)
                            reject({ code: "strvNotConn", msg: "Strava authorization is revoked" })
                        else
                            reject("Failed to delete strava token")
                    })
                        .catch(err => {
                            reject(err)
                        })
                }
                function loadRides(access_token) {
                    getStravaAthleteRoutes(token.rows[0].athlete_id, access_token)
                        .then(response => {
                            if (response.status !== 401) {
                                resolve(response.response)
                            } else {
                                deleteStravaToken()
                            }
                        })
                }
                if (token.rowCount == 1) {
                    if (Math.floor(Date.now() / 1000) < token.rows[0].expires_at) {
                        loadRides(token.rows[0].access_token)
                    } else {
                        refreshStravaToken(token.rows[0].refresh_token)
                            .then(response => {
                                db.runQueryWithValuesAsync(
                                    "UPDATE strava_tokens SET access_token = $1, refresh_token = $2, expires_at = $3 \
                                    WHERE userid = $4",
                                    [response.access_token, response.refresh_token, response.expires_at, user.userid]
                                )
                                    .then(() => {
                                        loadRides(response.access_token)
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            })
                            .catch(err => {
                                if (err.status == 400) {
                                    err.response.errors.forEach(e => {
                                        if (e.field === "refresh_token") deleteStravaToken()
                                    })
                                } else {
                                    reject(err)
                                }
                            })
                    }
                } else {
                    reject({ code: "strvNotConn", msg: "Strava account is not connected" })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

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
            reject({ code: "noTitleErr", msg: "Untitled rides are prohibited!" })
            return
        }
        if (calcDistance(data.lat, data.lon, data.start_lat, data.start_lon) <= 100000) {
            data.newRideId = generateId(11)
            function insertToDb() {
                const queries = [
                    {
                        text: "INSERT INTO rides (id, user_id, avg_speed, distance, duration, group_type,\
                    bike_type, date, title, comment, start_lat, start_lon, trackpoints, post_date, source, source_url, \
                    watts_kg, visibility, participant_limit, highlight, difficulty, ride_type) \
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW() AT TIME ZONE 'UTC', $14, $15, $16, $17, $18, $19, $20, $21)",
                        values: [
                            data.newRideId, data.user.userid, data.avg_speed, data.distance,
                            data.duration, data.group_type.toUpperCase(), data.bike_type.toLowerCase(), data.date,
                            data.title, data.comment, data.start_lat, data.start_lon, trackpoints, data.source,
                            data.source_url, data.watts_kg, data.visibility, data.participant_limit,
                            data.user.permissions.includes("highlight_ride"), data.difficulty, data.ride_type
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
                        const { sendNewRideNotification } =
                            require("../../utils/notifications/newRideFilteredNotifications")
                        if (data.visibility !== 'h')
                            sendNewRideNotification(data)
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
            reject({ code: "noTitleErr", msg: "Untitled rides are prohibited!" })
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

exports.deleteRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const queries = [
            {
                text: "DELETE FROM rides WHERE id = $1 AND user_id = $2",
                values: [data.id, data.user.userid]
            },
            {
                text: "DELETE FROM ride_participants WHERE ride_id = $1",
                values: [data.id]
            },
            {
                text: "DELETE FROM ride_comments WHERE ride_id = $1",
                values: [data.id]
            }
        ]
        db.runTransactionsAsync(queries)
            .then(rows => {
                if (rows[0].rowCount == 1) {
                    deleteObjects([
                        `${process.env.map_thumb_obj_key}minified\\${data.id}.png`,
                        `${process.env.map_thumb_obj_key}${data.id}.png`,
                    ])
                    resolve()
                } else {
                    reject("deleteRide: DELETE rowCount = 0")
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.joinRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT r.user_id, r.participant_limit, r.title, COUNT(rp.status) AS participants, \
            r.organization_id FROM rides AS r LEFT JOIN ride_participants AS rp ON rp.ride_id = r.id \
            WHERE r.id = $1 AND date > NOW() GROUP BY (r.id, rp.ride_id)",
            [data.id]
        )
            .then(res => {
                if (res.rowCount == 1) {
                    if (res.rows[0].participant_limit > res.rows[0].participants) {
                        function insertParticipant() {
                            db.runQueryWithValuesAsync(
                                "INSERT INTO ride_participants (user_id, ride_id, status, mute_disqus) VALUES ($1, $2, $3, $4)",
                                [data.user.userid, data.id, 'p', false]
                            )
                                .then(() => {
                                    if (data.user.userid !== res.rows[0].user_id) {
                                        sendNotifications([{
                                            userid: res.rows[0].user_id,
                                            body: "New user joined " + res.rows[0].title,
                                            data: { type: "newRideMember", url: "cyqler://app/ride/" + data.id }
                                        }], "pushNewUserInRide")
                                    }
                                    resolve()
                                })
                                .catch(err => {
                                    reject(err)
                                })
                        }
                        if (res.rows[0].organization_id == null) {
                            insertParticipant()
                        } else {
                            db.runQueryWithValuesAsync(
                                "SELECT user_id FROM organization_participants \
                                WHERE organization_id = $1 AND user_id = $2",
                                [res.rows[0].organization_id, data.user.userid]
                            )
                                .then(res1 => {
                                    if (res1.rowCount == 1) {
                                        insertParticipant()
                                    } else {
                                        reject({ code: "notOrgPart", msg: "You are not a part of that organization." })
                                    }
                                })
                                .catch(err => {
                                    reject(err)
                                })
                        }
                    } else {
                        reject({ code: "userLimit", msg: "Participant limit reached!" })
                    }
                } else {
                    reject(err)
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.leaveRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT date FROM rides WHERE id = $1 AND date > NOW()",
            [data.id]
        )
            .then(rides => {
                if (rides.rowCount == 1) {
                    db.runQueryWithValuesAsync(
                        "DELETE FROM ride_participants WHERE user_id = $1 AND ride_id = $2",
                        [data.user.userid, data.id]
                    )
                        .then(() => {
                            resolve()
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "ridePast", msg: "You cannot leave ride which you participated." })
                }
            })
            .catch(err => {
                reject(err)
            })

    })
    return result
}