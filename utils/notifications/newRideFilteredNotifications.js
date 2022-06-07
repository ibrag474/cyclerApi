const { getNewRideNotifPrefs } = require('../../models/userModel')
const { sendNotification } = require('../../utils/notifications/pushNotifications')
const calcDistance = require('../../utils/haversine').haversine
const { addToNotificationQueue } = require("./queueNotification")

exports.sendNewRideNotification = (data) => {
    getNewRideNotifPrefs()
        .then(res => {
            let users = []
            users = res.filter(r => {
                let res = true
                if (calcDistance(r.user_lat, r.user_lon, data.start_lat, data.start_lon)
                    > (r.ride_params.maxStartDist * 1000)) res = false
                if (r.ride_params.avgSpdLow !== null) {
                    if (data.avg_speed < r.ride_params.avgSpdLow) res = false
                }
                if (r.ride_params.avgSpdHigh !== null) {
                    if (data.avg_speed > r.ride_params.avgSpdHigh) res = false
                }
                if (r.ride_params.preferedDistLow !== null) {
                    if (data.distance < r.ride_params.preferedDistLow * 1000) res = false
                }
                if (r.ride_params.preferedDistHigh !== null) {
                    if (data.distance > r.ride_params.preferedDistHigh * 1000) res = false
                }
                if (r.ride_params.rideTimeLow !== null) {
                    if (new Date(data.date).getHours() < r.ride_params.rideTimeLow) res = false
                }
                if (r.ride_params.rideTimeHigh !== null) {
                    if (new Date(data.date).getHours() > r.ride_params.rideTimeHigh) res = false
                }
                if (r.ride_params.rideDateLow !== null) {
                    if (new Date(data.date) < r.ride_params.rideDateLow) res = false
                }
                if (r.ride_params.rideDateHigh !== null) {
                    if (new Date(data.date) > r.ride_params.rideDateHigh) res = false
                }
                if (r.ride_params.wattsKgLow !== null) {
                    if (new Date(data.watts_kg) < r.ride_params.wattsKgLow) res = false
                }
                if (r.ride_params.wattsKgHigh !== null) {
                    if (new Date(data.watts_kg) > r.ride_params.wattsKgHigh) res = false
                }
                if (r.ride_params.bikeType !== null) {
                    if (data.bike_type.toLowerCase() === r.ride_params.bikeType) res = false
                }
                if (r.ride_params.groupType !== null) {
                    if (data.group_type.toLowerCase() === r.ride_params.groupType) res = false
                }
                return res
            })
            let notification = {
                userIds: [],
                body: "You might want to join this ride - " + data.title,
                data: { type: "newRide", url: `cyqler://app/ride/${data.newRideId}` }
            }
            users.forEach(u => {
                if (data.user.userid !== u.user_id) {
                    notification.userIds.push(u.user_id)
                }
            })
            if ((new Date(data.date) - Date.now()) < 86400000) {
                sendNotification(notification)
            } else {
                addToNotificationQueue(notification.userIds, 1)
            }
        })
        .catch(err => {
            console.log(err)
        })
}