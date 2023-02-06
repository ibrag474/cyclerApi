const db = require('../../utils/db/db')
const { signGenericToken, decodeGenericToken } = require("../../utils/jwt/jwt")
const { generateId } = require('../../utils/genId')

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
                                `https://cyqler.com/api?page=join_organization/${token}`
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
        const decodedToken = await decodeGenericToken(data.token).catch(err => reject(err))
        db.runQueryWithValuesAsync(
            "INSERT INTO organization_participants (user_id, organization_id, type, joining_date) \
            VALUES ($1, $2, 0, NOW())",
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

exports.getUserStats = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        //check if user is organizations admin or analytic
        db.runQueryWithValuesAsync(
            "SELECT type FROM organization_participants \
            WHERE organization_id = $1 AND user_id = $2 AND type IN(1, 2)",
            [data.organization_id, data.user.userid]
        )
            .then(({ rowCount }) => {
                if (rowCount == 1) {
                    const query = {
                        text: "SELECT u.name, u.surname, op.number_of_points, \
                        AVG(avg_speed)::numeric(5,2) AS avg_speed, SUM(distance) AS distance \
                        FROM organization_participants op LEFT JOIN users u ON u.id = op.user_id \
                        LEFT JOIN user_ride_history urh ON urh.user_id = op.user_id \
                        WHERE organization_id = $1",
                        values: [data.organization_id]
                    }
                    if (data.period === "month") {
                        query.text += " AND date > NOW() - INTERVAL '1 MONTH' "
                    } else if (data.period === "year") {
                        query.text += " AND date > NOW() - INTERVAL '1 YEAR' "
                    } else if (data.period === "total") {
                        query.text += " "
                    } else {
                        query.text += " AND date > NOW() - INTERVAL '1 MONTH' "
                    }
                    query.text += "GROUP BY op.user_id, u.name, u.surname, op.number_of_points"
                    db.runQueryAsync(query)
                        .then(({ rows }) => {
                            resolve(rows)
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "noPermission", msg: "You do not have permission." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.startStopActivity = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        data.lat = data.lat.toFixed(5)
        data.lon = data.lon.toFixed(5)
        db.runQueryWithValuesAsync(
            "SELECT organization_id FROM organization_participants \
            WHERE user_id = $1",
            [data.user.userid]
        )
            .then(res0 => {
                if (res0.rowCount > 0) {
                    db.runQueryWithValuesAsync(
                        "SELECT id FROM user_ride_history WHERE user_id = $1 AND finish_lat IS NULL AND finish_lon IS NULL",
                        [data.user.userid]
                    )
                        .then(res => {
                            if (res.rowCount > 0) {
                                const queries = [
                                    {
                                        text: "UPDATE user_ride_history SET \
                                    distance = CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($2, $1)) AS int), \
                                    duration = (EXTRACT(EPOCH FROM (NOW() - date)) / 60), \
                                    avg_speed = (CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($2, $1)) AS int) / 1000) / (EXTRACT(EPOCH FROM (NOW() - date)) / 3600), \
                                    finish_lat = $1, finish_lon = $2 WHERE id = $3",
                                        values: [data.lat, data.lon, res.rows[0].id]
                                    },
                                    {
                                        text: "UPDATE organization_participants SET \
                                        number_of_points = number_of_points + \
                                        (points_coefficient * (SELECT points_per_km FROM organizations WHERE id = organization_id) * (SELECT SUM(distance / 1000) FROM user_ride_history \
                                        WHERE user_id = $1)) WHERE user_id = $1",
                                        values: [data.user.userid]
                                    }
                                ]
                                db.runTransactionsAsync(queries)
                                    .then(res1 => {
                                        resolve("finished")
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            } else {
                                const id = generateId(11)
                                db.runQueryWithValuesAsync(
                                    "INSERT INTO user_ride_history \
                                (id, user_id, date, start_lat, start_lon) \
                                VALUES ($1, $2, NOW(), $3, $4)",
                                    [id, data.user.userid, data.lat, data.lon]
                                )
                                    .then(res1 => {
                                        resolve("started")
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            }
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "noPermission", msg: "Only organization members can track their activities." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.startActivity = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        data.lat = data.lat.toFixed(5)
        data.lon = data.lon.toFixed(5)
        db.runQueryWithValuesAsync(
            "SELECT organization_id FROM organization_participants \
            WHERE user_id = $1",
            [data.user.userid]
        )
            .then(res0 => {
                if (res0.rowCount > 0) {
                    const id = generateId(11)
                    db.runQueryWithValuesAsync(
                        "INSERT INTO user_ride_history \
                                (id, user_id, date, start_lat, start_lon) \
                                VALUES ($1, $2, $3, $4, $5) RETURNING id",
                        [id, data.user.userid, data.date, data.lat, data.lon]
                    )
                        .then(res1 => {
                            resolve(res1.rows[0].id)
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "noPermission", msg: "Only organization members can track their activities." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.stopActivity = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        data.lat = data.lat.toFixed(5)
        data.lon = data.lon.toFixed(5)
        db.runQueryWithValuesAsync(
            "SELECT organization_id FROM organization_participants \
            WHERE user_id = $1",
            [data.user.userid]
        )
            .then(res0 => {
                if (res0.rowCount > 0) {
                    db.runQueryWithValuesAsync(
                        "SELECT id FROM user_ride_history WHERE user_id = $1 AND id = $2",
                        [data.user.userid, data.id]
                    )
                        .then(res => {
                            if (res.rowCount > 0) {
                                const queries = [
                                    {
                                        text: "UPDATE user_ride_history SET \
                                    distance = CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($2, $1)) AS int), \
                                    duration = (EXTRACT(EPOCH FROM ($4 - date)) / 60), \
                                    avg_speed = (CAST(ST_DistanceSphere(ST_MakePoint(start_lon, start_lat),ST_MakePoint($2, $1)) AS int) / 1000) / (EXTRACT(EPOCH FROM ($4 - date)) / 3600), \
                                    finish_lat = $1, finish_lon = $2 WHERE id = $3",
                                        values: [data.lat, data.lon, res.rows[0].id, data.date]
                                    },
                                    {
                                        text: "UPDATE organization_participants SET \
                                        number_of_points = number_of_points + \
                                        (points_coefficient * (SELECT points_per_km FROM organizations WHERE id = organization_id) * (SELECT SUM(distance / 1000) FROM user_ride_history \
                                        WHERE user_id = $1)) WHERE user_id = $1",
                                        values: [data.user.userid]
                                    }
                                ]
                                db.runTransactionsAsync(queries)
                                    .then(res1 => {
                                        resolve("finished")
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            }
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "noPermission", msg: "Only organization members can track their activities." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.postActivity = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        data.startLat = data.startLat.toFixed(5)
        data.startLon = data.startLon.toFixed(5)
        data.finishLat = data.finishLat.toFixed(5)
        data.finishLon = data.finishLon.toFixed(5)
        if (data.startLat == data.finishLat && data.startLon == data.finishLon) {
            reject({ code: "distanceZero", msg: "No traveled distance"})
        }
        db.runQueryWithValuesAsync(
            "SELECT organization_id FROM organization_participants \
            WHERE user_id = $1",
            [data.user.userid]
        )
            .then(res0 => {
                if (res0.rowCount > 0) {
                    const id = generateId(11)
                    const duration = Math.round((data.finishDate - data.startDate) / 1000)
                    const queries = [
                        {
                            text: "INSERT INTO user_ride_history (id, user_id, avg_speed, distance, duration, date, start_lat, start_lon, finish_lat, finish_lon) \
                            VALUES ($1, $2, (CAST(ST_DistanceSphere(ST_MakePoint($6, $5),ST_MakePoint($8, $7)) AS float) / 1000) / ($4::float / 3600), \
                            CAST(ST_DistanceSphere(ST_MakePoint($8, $7),ST_MakePoint($6, $5)) AS int), $4 / 60, $3, $5, $6, $7, $8)",
                            values: [id, data.user.userid, new Date(data.startDate), duration, data.startLat, data.startLon, data.finishLat, data.finishLon]
                        },
                        {
                            text: "UPDATE organization_participants SET \
                            number_of_points = number_of_points + \
                            (points_coefficient * (SELECT points_per_km FROM organizations WHERE id = organization_id) * (SELECT SUM(distance / 1000) FROM user_ride_history \
                            WHERE user_id = $1)) WHERE user_id = $1",
                            values: [data.user.userid]
                        }
                    ]
                    db.runTransactionsAsync(queries)
                        .then(res1 => {
                            resolve("recorded")
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "noPermission", msg: "Only organization members can track their activities." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getUserNumber = async (data) => {
    let result = await new Promise(async (resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT COUNT(*) AS users FROM organization_participants \
            WHERE organization_id = \
            (SELECT organization_id FROM organization_participants WHERE organization_id = $1 AND user_id = $2)",
            [data.organization_id, data.user.userid]
        )
            .then(res => {
                resolve(res.rows[0])
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}