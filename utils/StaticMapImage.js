const { getStaticMap } = require('./mapbox/mapbox')
const { putObject } = require("./aws")
const { createGeoJson } = require('./mapbox/geoJson')

async function getStaticMapImage(geoJson, resolution, lat, lon) {
    let result = await new Promise(async (resolve, reject) => {
        getStaticMap(geoJson, resolution, lat, lon)
            .then(img => {
                resolve(img)
            })
            .catch(e => {
                reject(e)
            })
    })
    return result
}

function generateGeoJson(trackpoints) {
    let coords = []
    if (trackpoints.length >= 2)
        for (let i = 0; i < trackpoints.length; i += 2)
            coords.push([trackpoints[i], trackpoints[i + 1]])
    return encodeURIComponent(JSON.stringify(createGeoJson(coords, 0.0001)))
}

exports.uploadMap = async (rideId, trackpoints, onlyMin) => {
    let result = await new Promise(async (resolve, reject) => {
        const geoJson = generateGeoJson(trackpoints)
        if (!onlyMin) {
            const mapImage = await getStaticMapImage(geoJson, "1280x720")
                .catch(err => reject(err))
            await putObject(`${process.env.map_thumb_obj_key}${rideId}.png`, Buffer.from(mapImage))
                .catch(err => {
                    reject(err)
                })
        }
        const mapImageMinified = await getStaticMapImage(geoJson, "428x172")
            .catch(err => reject(err))
        await putObject(`${process.env.map_thumb_obj_key}minified\\${rideId}.png`, Buffer.from(mapImageMinified))
            .catch(err => {
                reject(err)
            })
        resolve()
    })
    return result
}

exports.uploadFreeRideMap = async (rideId, trackpoints) => {
    let result = await new Promise(async (resolve, reject) => {
        const geoJson = generateGeoJson(trackpoints)
        const mapImageMinified = await getStaticMapImage(geoJson, "428x172", trackpoints[0], trackpoints[1])
            .catch(err => reject(err))
        await putObject(`${process.env.map_thumb_obj_key}minified\\${rideId}.png`, Buffer.from(mapImageMinified))
            .catch(err => {
                reject(err)
            })
        resolve()
    })
    return result
}