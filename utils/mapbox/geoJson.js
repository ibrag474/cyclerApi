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
    /*let simplified = simplify(geoJson, precision);
    console.log(encodeURIComponent(JSON.stringify(simplified)).length)
    while (encodeURIComponent(JSON.stringify(simplified)).length > 7990) {
        simpPrecision += simpPrecision / 6
        simplified = simplify(geoJson, simpPrecision)
        console.log(encodeURIComponent(JSON.stringify(simplified)).length)
    }*/

    let simplified = null
    // Set the acceptable result.
    let simpTargetLo = 7700;
    let simpTargetHi = 7990;

    // Set the initial epsilon range which needs to be outside the estimated solution.
    let epsilonLo = 0.1;
    let epsilonHi = 0.00001;
    let epsilonMid;

    // Calculate the initial low and high simp values.
    let simpLo = simplify(geoJson, epsilonLo);
    let simpHi = simplify(geoJson, epsilonHi);
    let simpMid;
    // Ensure that the initial simp values fall outside the target range.
    if (!(encodeURIComponent(JSON.stringify(simpLo)).length <= simpTargetLo
        && simpTargetHi <= encodeURIComponent(JSON.stringify(simpHi)).length)) {
        throw new Error(`Initial epsilon need expanding.\n  epsilonLo ${epsilonLo} returns ${simpLo.length}\n  epsilonHi ${epsilonHi} returns ${simpHi.length}`);
    }

    // Finally, let's ensure we don't get into an infinite loop in the event that
    // their is no solution or the solution oscillates outside the target range.
    let iterations = 0;
    let maxIterations = 100;

    do {

        // Calculate the simp at the midpoint of the low and high epsilon.
        epsilonMid = (epsilonLo + epsilonHi) / 2;
        simpMid = simplify(geoJson, epsilonMid);

        // Narrow the epsilon low and high range if the simp result is still outside
        // both the target low and high.
        if (encodeURIComponent(JSON.stringify(simpMid)).length < simpTargetLo) {
            epsilonLo = epsilonMid;
        } else if (simpTargetHi < encodeURIComponent(JSON.stringify(simpMid)).length) {
            epsilonHi = epsilonMid;
        } else {
            // Otherwise, we have a solution!
            simplified = simpMid;
            break;
        }

        iterations++;

    } while (iterations < maxIterations);
    console.log(iterations)
    if (iterations < maxIterations) {
        console.log(`epsilon ${epsilonMid} returns ${encodeURIComponent(JSON.stringify(simpMid)).length}`);
    } else {
        console.error(`Unable to find solution.`);
    }

    return simplified
}