const https = require('https')
const Stream = require('stream').Transform
const polyline = require('./polyline')

exports.getStaticMap = async (trackpoints) => {
    let result = await new Promise((resolve, reject) => {
        let coords = []
        for (let i = 0; i < trackpoints.length; i += 2)
            coords.push([trackpoints[i], trackpoints[i + 1]])
        const pol = encodeURIComponent(polyline.encodePoints(coords))
        console.log(`https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/path-5+f44-0.5(${pol})`
        + `/auto/428x172?access_token=`
        + process.env.mapbox_token)
        https.get(`https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/path-5+f44-0.5(${pol})`
            + `/auto/428x172?access_token=`
            + process.env.mapbox_token, (res) => {
                var data = new Stream();
                res.on('data', function (chunk) {
                    data.push(chunk)
                });
                res.on('end', () => {
                    resolve(data.read())
                });

            }).on('error', (e) => {
                reject(e)
            });
    })
    return result
}