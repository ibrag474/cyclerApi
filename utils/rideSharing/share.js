const { getObjectSignedUrl } = require('../aws')
const db = require('../db/db')
exports.shareRide = (req, res) => {
    const query = {
        text: "SELECT avg_speed, distance, duration, group_type, bike_type, \
                date, title, comment, start_lat, start_lon, source, \
                watts_kg FROM rides WHERE rides.id = $1",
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
                            <meta property="og:title" content="Let's ride together">
                            <meta property="og:image" content="${mapUrl}">
                            <title>Let's ride together | Cyqler</title>
                        </head>
                        <body>
                            <h1>${rows[0].title ? rows[0].title : 'Untitled'}</h1>
                            <img src="${mapUrl}"
                            width="100%"></img>
                            <br>
                            <a href="cyqler://app/ride/${req.query.id}">Open app</a>
                            <a href="https://play.google.com/store/apps/details?id=com.cyqler.cyqler">
                                Download app
                            </a>
                            <br/>
                            <br/>
                            <table>
                                <tr>
                                    <td>Average speed</td>
                                    <td>${rows[0].avg_speed} km/h</td>
                                </tr>
                                <tr>
                                    <td>Distance</td>
                                    <td>${(rows[0].distance / 1000).toFixed(2)} km</td>
                                </tr>
                                <tr>
                                    <td>Duration</td>
                                    <td>${(rows[0].duration / 60).toFixed(1)} h</td>
                                </tr>
                                <tr>
                                    <td>Group type</td>
                                    <td>${groupType[rows[0].group_type]}</td>
                                </tr>
                                <tr>
                                    <td>Bike type</td>
                                    <td>${rows[0].bike_type}</td>
                                </tr>
                                <tr>
                                    <td>Date</td>
                                    <td>${new Date(rows[0].date).getFullYear()} ${months[new Date(rows[0].date).getMonth()]} ${new Date(rows[0].date).getDate()}</td>
                                </tr>
                                <tr>
                                    <td>Comment</td>
                                    <td>${rows[0].comment ? rows[0].comment : '-'}</td>
                                </tr>
                                <tr>
                                    <td>Start point</td>
                                    <td>${rows[0].start_lat} ${rows[0].start_lon}</td>
                                </tr>
                                <tr>
                                    <td>Watts/kg</td>
                                    <td>${rows[0].watts_kg ? rows[0].watts_kg : '-'}</td>
                                </tr>
                            </table>
                            <br>
                            <a href="cyqler://app/ride/${req.query.id}">Open app</a>
                            <a href="https://play.google.com/store/apps/details?id=com.cyqler.cyqler">
                                Download app
                            </a>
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