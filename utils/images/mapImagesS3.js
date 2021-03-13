exports.loadMapImage = (rideId) => {
    let bitmap = require('fs').readFileSync(`${rideId}.png`)
    return Buffer.from(bitmap).toString('base64')
}