const db = require('../utils/db/db')
const { getObjectSignedUrl } = require('../utils/aws')

exports.nearbyRides = async (data) => {
    let result = await new Promise((resolve, reject) => {
        data.range = data.range == undefined ? 0 : data.range
        const query = {
            text: "SELECT id, avg_speed, distance, duration, group_type, bike_type, source, date, title, \
            CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) AS from_me \
            FROM rides LEFT JOIN ride_participants ON ride_participants.ride_id = id \ \
            WHERE CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) <= $3 \
            AND visibility = 'a' AND date >= NOW() AT TIME ZONE 'UTC'",
            values: [data.lon, data.lat, data.from_me, data.range]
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

        query.text += "GROUP BY (id, ride_participants.ride_id) \
            HAVING COUNT(ride_participants.status) < participant_limit ORDER BY from_me ASC LIMIT 10 OFFSET $4"

        db.runQueryAsync(query)
            .then(res => {
                res.rows = res.rows.map(r => {
                    r.date = new Date(r.date).setHours(0, 0)
                    if (r.source !== "free")
                        r.mapImg = getObjectSignedUrl(`${process.env.map_thumb_obj_key}minified\\${r.id}.png`)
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

exports.getRide = async (data) => {
    let result = await new Promise((resolve, reject) => {
        const query = [
            {
                text: "SELECT rides.id, avg_speed, distance, duration, group_type, bike_type, date, \
                    title, comment, trackpoints, source, source_url, visibility, watts_kg, \
                    CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($1, $2)) AS int) AS from_me \
                    FROM rides WHERE rides.id = $3",
                values: [data.lon, data.lat, data.id]
            }
        ]
        db.runQueryAsync(query[0])
            .then(ride => {
                if (ride.rows[0].status == null) ride.rows[0].status = 'n'
                ride.rows[0].date = new Date(ride.rows[0].date).setHours(0, 0)
                if (ride.source !== "free") {
                    ride.rows[0].mapImg = getObjectSignedUrl(
                        ride.rows[0].source === "gpx" ?
                            `${process.env.map_thumb_obj_key}${ride.rows[0].id}.png`
                            :
                            `${process.env.map_thumb_obj_key}minified\\${ride.rows[0].id}.png`
                    )
                }
                resolve(ride.rows[0])
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}