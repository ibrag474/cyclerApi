const { Expo } = require('expo-server-sdk')
const { getPushTokens, unregisterPushToken } = require('../../models/notificationsModel')
const { getMultipleUserPreferences } = require('../../models/userModel')

let expo = new Expo()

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
        console.log(pushTokens)
        notifications.forEach(n => {
            const clientTokens = pushTokens.filter(t => t.userid == n.userid)
            clientTokens.forEach(ct => {
                messages.push({
                    to: ct.token,
                    sound: 'default',
                    body: n.body,
                    data: n.data,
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
                console.log(ticketChunk)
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