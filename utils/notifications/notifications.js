const webpush = require('web-push')

const publicVapidKey = process.env.public_vapid_key
const privateVapidKey = process.env.private_vapid_key

webpush.setVapidDetails('mailto:a.c@a.c', publicVapidKey, privateVapidKey)
const {getSubscribtions} = require('../../models/notificationModel')

exports.sendNotification = (title, body, lang) => {
    getSubscribtions(lang)
    .then(subs => {
        const payload = JSON.stringify({ title: title, body: body})
        let subscription = {}
        subs.forEach(sub => {
            subscription.endpoint = sub.endpoint
            subscription.keys = {}
            subscription.keys.auth = sub.auth
            subscription.keys.p256dh = sub.p256dh
            webpush.sendNotification(subscription, payload).catch(error => {
                console.error(error.stack)
            })
        })
    })
    .catch(err => {
        console.log(err)
        res.status(400).json({error: {message: "Failed"}})
    })
}