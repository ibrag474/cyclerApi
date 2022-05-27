const https = require('https')
const Stream = require('stream').Transform

exports.getStaticMap = async (geoJson, resolution, lat, lon) => {
    let result = await new Promise((resolve, reject) => {
        //small image resolution 428x172
        console.log((`https://api.mapbox.com/styles/v1/mapbox/streets-v11/static`
        + `/geojson(${geoJson})/${lat !== undefined ? `${lon},${lat},13,0,0` : "auto"}`
        + `/${resolution}?logo=false&access_token=`
        + process.env.mapbox_token).length)
        https.get(`https://api.mapbox.com/styles/v1/mapbox/streets-v11/static`
            + `/geojson(${geoJson})/${lat !== undefined ? `${lon},${lat},13,0,0` : "auto"}`
            + `/${resolution}?logo=false&access_token=`
            + process.env.mapbox_token, (res) => {
                var data = new Stream()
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