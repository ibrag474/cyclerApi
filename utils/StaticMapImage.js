const { getStaticMap } = require('./mapbox/mapbox')
const { putObject } = require("./aws")

async function getStaticMapImage(trackpoints) {
    let result = await new Promise(async (resolve, reject) => {
        getStaticMap(trackpoints)
            .then(img => {
                resolve(img)
            })
            .catch(e => {
                reject(e)
            })
    })
    return result
}

exports.uploadMap = async (rideId, trackpoints) => {
    let result = await new Promise(async (resolve, reject) => {
        const file = await getStaticMapImage(trackpoints)
            .catch(err => reject(err))

        putObject(`${process.env.map_thumb_obj_key}${rideId}.png`, Buffer.from(file))
            .then(() => {
                resolve()
            })
            .catch(err => {
                reject(e)
            })
    })
    return result
}