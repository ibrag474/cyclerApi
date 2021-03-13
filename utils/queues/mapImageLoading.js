const Queue = require('bull')
const { getStaticMap } = require('../mapbox/mapbox')

//Queue for map image of ride loading

// 1. Initiating the Queue
const loadMapImage = new Queue('loadMapImage')

const options = {
    delay: 1000,
    attempts: 10
}

exports.addToQueue = (rideId, trackpoints) => {
    const data = {
        rideId: rideId,
        trackpoints: trackpoints
    }
    loadMapImage.add(data, options)
}

async function loadNSave(rideId, trackpoints) {
    let result = await new Promise(async (resolve, reject) => {
        let img = await getStaticMap(trackpoints)
            .catch(e => {
                console.error(e)
                reject(e)
            })
        require('fs').writeFileSync(`${rideId}.png`, img)
        resolve()
        //prijungti aws s3
    })
    return result
}

loadMapImage.process(async job => {
    return await loadNSave(job.data.rideId, job.data.trackpoints)
})