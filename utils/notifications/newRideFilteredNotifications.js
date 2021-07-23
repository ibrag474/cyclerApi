const { getNewRideNotifPrefs } = require('../../models/userModel')

exports.sendNewRideNotification = (data) => {
    getNewRideNotifPrefs()
    .then(res => {
        console.log(res)
    })
    .catch(err => {
        console.log(err)
    })
}