const fetch = require('node-fetch')

const STRAVA_URL = "https://www.strava.com/api/v3"

exports.getStravaToken = async (code) => {
    const response = await fetch(
        `${STRAVA_URL}/oauth/token`
        +`?client_id=${process.env.strava_client_id}`
        +`&client_secret=${process.env.strava_client_secret}`
        +`&code=${code}`
        +`&grant_type=authorization_code`,
        {
            method: 'POST',
        }
    )
    return response.json()
}

exports.refreshStravaToken = async (refresh_token) => {
    const response = await fetch(
        `${STRAVA_URL}/oauth/token`
        +`?client_id=${process.env.strava_client_id}`
        +`&client_secret=${process.env.strava_client_secret}`
        +`&grant_type=refresh_token`
        +`&refresh_token=${refresh_token}`,
        {
            method: 'POST',
        }
    )
    return response.json()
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
    return response.json()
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