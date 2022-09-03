const simplify = require('simplify-geojson')

exports.createGeoJson = (trackpoints, startPoint) => {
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
                        parseFloat(startPoint[1]),
                        parseFloat(startPoint[0])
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

    let simplified = null
    let simpTargetLo = 7700
    let simpTargetHi = 7990

    let epsilonLo = 0.1
    let epsilonHi = 0.00001
    let epsilonMid

    let simpLo = simplify(geoJson, epsilonLo)
    let simpHi = simplify(geoJson, epsilonHi)
    let simpMid

    if (encodeURIComponent(JSON.stringify(geoJson)).length < 7900) {
        return geoJson
    }

    if (!(encodeURIComponent(JSON.stringify(simpLo)).length <= simpTargetLo
        && simpTargetHi <= encodeURIComponent(JSON.stringify(simpHi)).length)) {
        throw new Error(`Initial epsilon need expanding.\n  epsilonLo ${epsilonLo} returns ${simpLo.length}\n  epsilonHi ${epsilonHi} returns ${simpHi.length}`)
    }
    
    let iterations = 0

    do {

        epsilonMid = (epsilonLo + epsilonHi) / 2
        simpMid = simplify(geoJson, epsilonMid)

        if (encodeURIComponent(JSON.stringify(simpMid)).length < simpTargetLo) {
            if (iterations % 30 == 0) {
                simpTargetLo -= 100
            }
            epsilonLo = epsilonMid
        } else if (simpTargetHi < encodeURIComponent(JSON.stringify(simpMid)).length) {
            epsilonHi = epsilonMid
        } else {
            simplified = simpMid
            break
        }

        iterations++

    } while (encodeURIComponent(JSON.stringify(simpMid)).length < simpTargetLo
        || simpTargetHi < encodeURIComponent(JSON.stringify(simpMid)).length)
    
    return simplified
}