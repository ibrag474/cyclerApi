exports.loadMapImage = (rideId) => {
    let mapImg = require('fs').readFileSync(`${rideId}.png`)
    return mapImg
}