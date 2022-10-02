const generateGpxString = (trackpoints) => {
    let trkpt = ""
    for (let i = 0; i < trackpoints.length - 2; i += 2) {
        trkpt += `<trkpt lat="${trackpoints[i]}" lon="${trackpoints[i + 1]}"></trkpt>`
    }
    let gpx = `<?xml version="1.0" encoding="UTF-8"?>`
    +`<gpx creator="CyqlerGPX" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd" version="1.1" xmlns="http://www.topografix.com/GPX/1/1">`
    + `<trk><trkseg>${trkpt}</trkseg></trk></gpx>`
    return gpx
}

module.exports = generateGpxString