const { getObjectSignedUrl } = require('../aws')
const db = require('../db/db')
exports.shareRide = (req, res) => {
    const query = {
        text: "SELECT avg_speed, distance, duration, group_type, bike_type, \
                date, title, comment, start_lat, start_lon, source, \
                CONCAT(users.name, ' ', users.surname) AS author, \
                watts_kg FROM rides LEFT JOIN users ON users.id = rides.user_id \
                WHERE rides.id = $1",
        values: [req.query.id]
    }
    db.runQueryAsync(query)
        .then(({ rows, rowCount }) => {
            if (rowCount == 1) {
                const months = ["Jan", "Feb", "Mar", "Apr",
                    "May", "Jun", "Jul", "Aug",
                    "Sep", "Oct", "Nov", "Dec"]
                const groupType = {
                    M: "Man",
                    W: "Woman",
                    A: "All"
                }
                const bikeType = {
                    road: "Road",
                    mtb: "MTB",
                    gravel: "Gravel",
                    touring: "Touring"
                }
                const mapUrl = getObjectSignedUrl(
                    rows[0].source === "gpx" ?
                        `${process.env.map_thumb_obj_key}${req.query.id}.png`
                        :
                        `${process.env.map_thumb_obj_key}minified\\${req.query.id}.png`
                )
                res.send(`
                    <html>
                        <head>
                            <meta name="viewport" content="width=device-width, initial-scale=1">
                            <meta property="og:title" content="Let's ride bicycles with me">
                            <meta 
                                property="og:description" 
                                content="Join my ${rows[0].bike_type} bike ride:
                                    distance ${(rows[0].distance / 1000).toFixed(2)}km,
                                    avg speed ${rows[0].avg_speed}km/h, time ${(rows[0].duration / 60).toFixed(1)}h."
                            >
                            <meta property="og:image" content="${mapUrl}">
                            <meta 
                                name="description" 
                                content="Join my ${rows[0].bike_type} bike ride:
                                    distance ${(rows[0].distance / 1000).toFixed(2)}km,
                                    avg speed ${rows[0].avg_speed}km/h, time ${(rows[0].duration / 60).toFixed(1)}h.">
                            <link rel="stylesheet" href="share/style.css">
                            <title>Let's ride together | Cyqler</title>
                        </head>
                        <body>
                            <img src="${mapUrl}"
                            style="position: relative; width: 100%; z-index: -1"/>
                            <div 
                                class="grey-row rounded-top-corners"
                                style="margin-top: -20px">
                                <div class="button-container grey-row">
                                    <a 
                                        class="btn btn-green"
                                        href="cyqler://app/ride/${req.query.id}"
                                        target="_blank"
                                    >
                                        Open app
                                    </a>
                                    <a 
                                        class="btn btn-green"
                                        href="https://play.google.com/store/apps/details?id=com.cyqler.cyqler"
                                        target="_blank">
                                        Download app
                                    </a>
                                </div>
                            </div>
                            <table class="ride-info-table">
                                <tr class="grey-row">
                                    <td>Ride name</td>
                                    <td><p class="row-value">${rows[0].title}</p></td>
                                </tr>
                                <tr>
                                    <td>Average speed</td>
                                    <td><p class="row-value">${rows[0].avg_speed} km/h</p></td>
                                </tr>
                                <tr class="grey-row">
                                    <td>Distance</td>
                                    <td><p class="row-value">${(rows[0].distance / 1000).toFixed(2)} km</p></td>
                                </tr>
                                <tr>
                                    <td>Duration</td>
                                    <td><p class="row-value">${(rows[0].duration / 60).toFixed(1)} h</p></td>
                                </tr>
                                <tr class="grey-row">
                                    <td>Group type</td>
                                    <td><p class="row-value">${groupType[rows[0].group_type]}</p></td>
                                </tr>
                                <tr>
                                    <td>Bike type</td>
                                    <td><p class="row-value">${bikeType[rows[0].bike_type]}</p></td>
                                </tr>
                                <tr class="grey-row">
                                    <td>Date</td>
                                    <td><p class="row-value">${new Date(rows[0].date).getFullYear()} ${months[new Date(rows[0].date).getMonth()]} ${new Date(rows[0].date).getDate()}</td>
                                </tr>
                                <tr>
                                    <td>Author</td>
                                    <td><p class="row-value">${rows[0].author}</p></td>
                                </tr>
                                <tr class="grey-row">
                                    <td>Comment</td>
                                    <td><p class="row-value">${rows[0].comment ? rows[0].comment : '-'}</p></td>
                                </tr>
                                <tr>
                                    <td>Start point</td>
                                    <td><p class="row-value">${rows[0].start_lat} ${rows[0].start_lon}</p></td>
                                </tr>
                                <tr class="grey-row">
                                    <td>Watts/kg</td>
                                    <td><p class="row-value">${rows[0].watts_kg ? rows[0].watts_kg : '-'}</p></td>
                                </tr>
                            </table>
                            <div>
                                <div class="button-container">
                                    <a 
                                        class="btn btn-green"
                                        href="cyqler://app/ride/${req.query.id}"
                                        target="_blank"
                                    >
                                        Open app
                                    </a>
                                    <a 
                                        class="btn btn-green"
                                        href="https://play.google.com/store/apps/details?id=com.cyqler.cyqler"
                                        target="_blank">
                                        Download app
                                    </a>
                                </div>
                            </div>
                        </body>
                    </html>
                `)
            } else {
                res.status(404).send(`
                    <html>
                        <head>
                            <meta name="viewport" content="width=device-width, initial-scale=1">
                        </head>
                        <body>
                            <h1>Error 404</h1>
                            <p>Ride not found.</p>
                        </body>
                    </html>
                `)
            }
        })
        .catch(err => {
            console.log(err)
            res.status(500).send(`
                <html>
                    <head>
                        <meta name="viewport" content="width=device-width, initial-scale=1">
                    </head>
                    <body>
                        <h1>Unknown error</h1>
                    </body>
                </html>
            `)
        })
}