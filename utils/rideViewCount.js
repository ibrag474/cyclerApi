const db = require('./db/db')

const updateRideViews = async (rideIds, userid) => {
    const query = {
        text: "INSERT INTO ride_views (ride_id, user_id) VALUES",
        values: []
    }

    query.values.push(userid)

    rideIds.forEach((id, i) => {
        query.values.push(id)
        query.text += ` ($${query.values.length}, $1)`
        if (i < (rideIds.length - 1)) query.text += ','

    })
    query.text += " ON CONFLICT DO NOTHING"
    db.runQueryAsync(query)
        .catch(err => {
            console.log(err)
        })

}

module.exports = updateRideViews