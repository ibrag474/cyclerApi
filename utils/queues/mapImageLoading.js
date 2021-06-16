const Queue = require('bull')
const { getStaticMap } = require('../mapbox/mapbox')
const awsS3Queue = require('./awsS3PutObjectMapThumb')

//Queue for map image of ride loading

// 1. Initiating the Queue
const loadMapImage = new Queue('loadMapImage', {
    redis: {
        host: 'redis',
        port: 6379,
    }
})

const options = {
    delay: 1000,
    attempts: 3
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
        getStaticMap(trackpoints)
            .then(img => {
                awsS3Queue.addToQueue(rideId, img)
                resolve()
            })
            .catch(e => {
                console.error(e)
                reject(e)
            })        
    })
    return result
}

loadMapImage.process(async job => {
    return await loadNSave(job.data.rideId, job.data.trackpoints)
})