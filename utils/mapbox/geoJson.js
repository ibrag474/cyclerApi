const simplify = require('simplify-geojson')

exports.createGeoJson = (trackpoints, precision) => {
    let simpPrecision = precision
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
                    "marker-size": "small",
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
    let simplified = simplify(geoJson, precision)
    while (encodeURIComponent(JSON.stringify(simplified)).length > 7500) {
        simpPrecision *= 10
        simplified = simplify(geoJson, simpPrecision)
    }    
    return simplified
}