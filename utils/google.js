const { google } = require('googleapis');

const CLIENT_ID = process.env.google_client_id
const CLIENT_SECRET = process.env.google_client_secret
const REDIRECT_URL = process.env.google_redirect_url

const scopes = [
    "https://www.googleapis.com/auth/fitness.activity.read",
    "https://www.googleapis.com/auth/fitness.location.read",
    "https://www.googleapis.com/auth/fitness.location.write"
]

class GoogleFitOauth {
    constructor() {
        this.oauth2Client = new google.auth.OAuth2(
            CLIENT_ID,
            CLIENT_SECRET,
            REDIRECT_URL
        )
    }

    getAuthUrl() {
        const url = this.oauth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: scopes,
            prompt: 'consent'
        })
        return url
    }

    async getTokens(code) {
        const { tokens } = await this.oauth2Client.getToken(code)
        //oauth2Client.setCredentials(tokens);
        return tokens
    }
}

module.exports = GoogleFitOauth