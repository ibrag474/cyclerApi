const fetch = require('node-fetch')

const STRAVA_URL = "https://www.strava.com/api/v3"

exports.getStravaToken = async (code) => {
    const response = await fetch(
        `${STRAVA_URL}/oauth/token`
        + `?client_id=${process.env.strava_client_id}`
        + `&client_secret=${process.env.strava_client_secret}`
        + `&code=${code}`
        + `&grant_type=authorization_code`,
        {
            method: 'POST',
        }
    )
    return response.json()
}

exports.refreshStravaToken = async (refresh_token) => {
    const promise = await new Promise(async (resolve, reject) => {
        const response = await fetch(
            `${STRAVA_URL}/oauth/token`
            + `?client_id=${process.env.strava_client_id}`
            + `&client_secret=${process.env.strava_client_secret}`
            + `&grant_type=refresh_token`
            + `&refresh_token=${refresh_token}`,
            {
                method: 'POST',
            }
        )
        
        const responseJson = await response.json()

        if (response.status == 400) {
            reject({ status: response.status, response: responseJson })
        } else {
            resolve(responseJson)
        }
    })
    return promise
}

exports.getStravaAthleteRoutes = async (athleteId, access_token) => {
    //?page=&per_page=
    const response = await fetch(
        `${STRAVA_URL}/athletes/${athleteId}/routes`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        }
    )
    return {status: response.status, response: response.json()}
}

exports.getStravaAthleteRoute = async (routeId, access_token) => {
    const response = await fetch(
        `${STRAVA_URL}/routes/${routeId}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        }
    )
    return response.json()
}

exports.getStravaAthleteRouteGpx = async (routeId, access_token) => {
    let result = await new Promise(async (resolve, reject) => {
        const flow = require('xml-flow')
        const response = await fetch(
            `${STRAVA_URL}/routes/${routeId}/export_gpx`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${access_token}`
                }
            }
        )
        let xml = flow(response.body), trackpoints = [], rideName = "",
            link = ""
        xml.on('tag:trk', (meta) => {
            rideName = meta.name
            link = meta.link
        })
        xml.on('tag:trkpt', (trkpt) => {
            trackpoints.push(parseFloat(trkpt["$attrs"].lat).toFixed(5), parseFloat(trkpt["$attrs"].lon).toFixed(5))
        })
        xml.on('end', () => {
            resolve({ name: rideName, link: link,  trackpoints: trackpoints })
        })
    })
    return result
}