const simplify = require('simplify-geojson')

exports.createGeoJson = (trackpoints) => {
    let precision = 0.0001
    if (trackpoints.length > 4700) {
        precision = 0.001
    }
    let geoJson = {
        type: "FeatureCollection",
        features: [
            {
                type: "Feature",
                properties: {
                    stroke: "#f31c44",
                },
                geometry: {
                    type: "LineString",
                    coordinates: []
                }
            },
            {
                type: "Feature",
                properties: {
                    "marker-size": "s",
                    "marker-symbol": "s",
                    "marker-color": "#0f0"
                },
                geometry: {
                    type: "Point",
                    coordinates: [
                        parseFloat(trackpoints[0][1]),
                        parseFloat(trackpoints[0][0])
                    ]
                }
            }

        ]
    }
    for (let i = 0; i < trackpoints.length; i++) {
        geoJson.features[0].geometry.coordinates.push([
            parseFloat(trackpoints[i][1]),
            parseFloat(trackpoints[i][0])
        ])
    }
    return simplify(geoJson, precision)
}