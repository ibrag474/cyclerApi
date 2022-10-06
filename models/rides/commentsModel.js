const db = require('../../utils/db/db')
const { sendNotifications } = require('../../utils/notifications/pushNotifications')

exports.getComments = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT CONCAT(users.name, ' ', users.surname) AS author, comment, post_date FROM ride_comments \
            LEFT JOIN users ON users.id = ride_comments.user_id WHERE ride_id = $1 \
            ORDER BY post_date ASC",
            [data.rideId]
        )
            .then(res => {
                resolve(res.rows)
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.getMuteDisqusStatus = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT mute_disqus FROM ride_participants WHERE ride_id = $1 AND user_id = $2",
            [data.rideId, data.user.userid]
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

exports.changeMuteDisqusStatus = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "UPDATE ride_participants SET mute_disqus = NOT mute_disqus WHERE ride_id = $1 AND user_id = $2",
            [data.rideId, data.user.userid]
        )
            .then(res => {
                if (res.rowCount == 0)
                    reject({ code: "notMember", msg: "Only members can mute notifications." })
                else
                    resolve()
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}

exports.postComment = async (data) => {
    let result = await new Promise((resolve, reject) => {
        db.runQueryWithValuesAsync(
            "SELECT user_id, mute_disqus FROM ride_participants WHERE ride_id = $1",
            [data.rideId]
        )
            .then(participants => {
                if (participants.rows.findIndex(p => p.user_id == data.user.userid) != -1) {
                    db.runQueryWithValuesAsync("SELECT title FROM rides WHERE id = $1 AND date >= (NOW() - interval '3 day')",
                        [data.rideId])
                        .then(rides => {
                            if (rides.rowCount == 1) {
                                db.runQueryWithValuesAsync(
                                    "INSERT INTO ride_comments (ride_id, user_id, comment, post_date) \
                                    VALUES($1, $2, $3, NOW())",
                                    [data.rideId, data.user.userid, data.comment]
                                )
                                    .then(res => {
                                        let notifications = []
                                        participants.rows.forEach(p => {
                                            if (!p.mute_disqus && p.user_id !== data.user.userid) {
                                                notifications.push({
                                                    userid: p.user_id,
                                                    body: "New message in " + rides.rows[0].title + " discussion",
                                                    data: {
                                                        type: "newRideComment",
                                                        url: "cyqler://app/discussion/" + data.rideId,
                                                        rideId: data.rideId
                                                    }
                                                })
                                            }
                                        })
                                        sendNotifications(notifications)
                                        resolve()
                                    })
                                    .catch(err => {
                                        reject(err)
                                    })
                            } else {
                                reject({ code: "ridePast", msg: "You cannot leave comments on past rides." })
                            }
                        })
                        .catch(err => {
                            reject(err)
                        })
                } else {
                    reject({ code: "notMember", msg: "Only members can write comments." })
                }
            })
            .catch(err => {
                reject(err)
            })
    })
    return result
}