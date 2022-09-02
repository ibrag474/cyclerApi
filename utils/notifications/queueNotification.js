const db = require('../db/db')
const { generateId } = require('../genId')

exports.addToNotificationQueue = (userIds, type) => {
    if (userIds.length > 0) {
        let query = {
            text: "INSERT INTO notifications (id, date, userid, type) \
                VALUES ",
            values: []
        }
        userIds.forEach((u, i) => {
            const newNotifId = generateId(11)
            query.text += `($${query.values.length + 1}, NOW(),`
                + ` $${query.values.length + 2}, $${query.values.length + 3})`
            if (i < (userIds.length - 1)) query.text += ', '
            query.values.push(newNotifId, u, type)
        })
        db.runQueryAsync(query)
            .catch(err => {
                console.log("queueNotification", err)
            })
    }
}