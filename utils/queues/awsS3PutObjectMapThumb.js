const Queue = require('bull')
const { putObject } = require("../aws")

//Queue for map image of ride loading

// 1. Initiating the Queue
const awsS3Upload = new Queue('awsS3Upload', {
    redis: {
        host: 'redis',
        port: 6379,
    }
})

const options = {
    delay: 1000,
    attempts: 10
}

exports.addToQueue = (rideId, file) => {
    const data = {
        rideId: rideId,
        file: file
    }
    awsS3Upload.add(data, options)
}

async function upload(rideId, file) {
    let result = await new Promise(async (resolve, reject) => {
        putObject(`${process.env.map_thumb_obj_key}${rideId}.png`, Buffer.from(file))
        .then(() => {
            resolve()
        })
        .catch(e => {
            console.error(e)
            reject(e)
        })
    })
    return result
}

awsS3Upload.process(async job => {
    return await upload(job.data.rideId, job.data.file)
})