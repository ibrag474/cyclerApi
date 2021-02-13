const express = require('express')
const bp = require('body-parser')
const cors = require('cors')
const app = express()
const accessMgr = require('./utils/accessManager/accessManager')

const passport = require('passport')
const FacebookTokenStrategy = require('passport-facebook-token')

const authRouter = require('./routes/auth')
const ridesRouter= require('./routes/rides')

app.use(bp.json({limit: '50mb'}))
app.use(bp.urlencoded({extended: false}))
app.use(cors())

//decode jwt
app.use(accessMgr.checkToken)

passport.use(new FacebookTokenStrategy({
    clientID: process.env.facebook_client_id,
    clientSecret: process.env.facebook_client_secret,
  }, function(accessToken, refreshToken, profile, done) {
    return done('', profile._json, '')
  }
))

app.use('/auth', authRouter)
app.use('/rides', ridesRouter)

app.listen(process.env.port, process.env.host, () => {
    console.log(`Cycler running on port ${process.env.port}`)
})

module.exports = app