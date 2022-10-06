const { Expo } = require('expo-server-sdk')
const { getPushTokens, unregisterPushToken } = require('../../models/notificationsModel')
const { getMultipleUserPreferences } = require('../../models/userModel')
const fetch = require('node-fetch')

let expo = new Expo()

//Currently does not support notification types
exports.sendThroughNTService = (notification) => {
    fetch(
        `${process.env.notification_service_base_url}/notifications/send`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notification: notification })
    })
    .then(async response => {
        if (response.status != 200) {
            console.log(await response.json())
        } 
    })
    .catch(err => { console.error(err) })
}

exports.sendNotification = async (notification, type) => {
    let messages = [];
    let userids = notification.userIds
    let pushTokens = await getPushTokens(userids).catch(err => console.error(err))
    if (type !== undefined) {
        const preferences = await getMultipleUserPreferences({ userIds: userids })
            .catch(err => { console.log(err) })

        preferences.forEach(pr => {
            if (!pr.prefs.push || !pr.prefs[type]) {
                pushTokens = pushTokens.filter(pt => pt.userid !== pr.user_id)
            }
        })
        messages.push({
            to: [],
            sound: 'default',
            body: notification.body,
            data: notification.data,
            priority: "high"
        })
        pushTokens.forEach(ct => {
            messages[0].to.push(ct.token)
        })
    } else {
        messages.push({
            to: [],
            sound: 'default',
            body: notification.body,
            data: notification.data,
            priority: "high"
        })
        pushTokens.forEach(ct => {
            messages[0].to.push(ct.token)
        })
    }


    let chunks = expo.chunkPushNotifications(messages);
    // Send the chunks to the Expo push notification service. There are
    // different strategies you could use. A simple one is to send one chunk at a
    // time, which nicely spreads the load out over time:
    for (let chunk of chunks) {
        try {
            let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            ticketChunk.forEach((t, i) => {
                if (t.status === "error")
                    if (t.details.error === "DeviceNotRegistered")
                        unregisterPushToken(messages[0].to[i]).catch(err => console.error(err))
            })
        } catch (error) {
            console.error(error);
        }
    }
}
//type is used to check if user prefers to get this type of notifications
//sendNotifications([{userid: 'oMtFKsXCmJB', body: "Testing notifications", data: {some: "data"}}])
exports.sendNotifications = async (notifications, type) => {
    let messages = [];
    let userids = notifications.map(e => e.userid)
    let pushTokens = await getPushTokens(userids).catch(err => console.error(err))
    if (type !== undefined) {
        const preferences = await getMultipleUserPreferences({ userIds: userids })
            .catch(err => { console.log(err) })

        preferences.forEach(pr => {
            if (!pr.prefs.push || !pr.prefs[type]) {
                pushTokens = pushTokens.filter(pt => pt.userid !== pr.user_id)
            }
        })
        notifications.forEach(n => {
            const clientTokens = pushTokens.filter(t => t.userid == n.userid)
            clientTokens.forEach(ct => {
                messages.push({
                    to: ct.token,
                    sound: 'default',
                    body: n.body,
                    data: n.data,
                    priority: "high"
                })
            })
        })
    } else {
        notifications.forEach(n => {
            const clientTokens = pushTokens.filter(t => t.userid == n.userid)
            clientTokens.forEach(ct => {
                messages.push({
                    to: ct.token,
                    sound: 'default',
                    body: n.body,
                    data: n.data,
                    priority: "high"
                })
            })
        })
    }


    let chunks = expo.chunkPushNotifications(messages);
    // Send the chunks to the Expo push notification service. There are
    // different strategies you could use. A simple one is to send one chunk at a
    // time, which nicely spreads the load out over time:
    let ntIndex = 0
    for (let chunk of chunks) {
        try {
            let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            if (ticketChunk[0].status === "error") {
                if (ticketChunk[0].details.error === "DeviceNotRegistered") {
                    unregisterPushToken(messages[ntIndex].to).catch(err => console.error(err))
                }
            }
        } catch (error) {
            console.error(error);
        }
        ntIndex++
    }
}