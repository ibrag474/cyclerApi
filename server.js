const express = require('express')
const cors = require('cors')
const app = express()
const httpServer = require("http").createServer(app)
const accessMgr = require('./utils/accessManager/accessManager')

const passport = require('passport')
const FacebookTokenStrategy = require('passport-facebook-token')

const authRouter = require('./routes/auth')
const guestRouter = require('./routes/guest')
const ridesRouter = require('./routes/rides')
const userRouter = require('./routes/user')
const notificationsRouter = require('./routes/notifications')

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: false }))
app.use(cors())

passport.use(new FacebookTokenStrategy({
  clientID: process.env.facebook_client_id,
  clientSecret: process.env.facebook_client_secret,
}, function (accessToken, refreshToken, profile, done) {
  return done('', profile._json, '')
}
))

app.get('/internal-test-api', function (req, res) {
  res.sendFile('deepLink.html', { root: __dirname });
})

app.get('/internal-test-api/share', function (req, res) {
  const { shareRide } = require('./utils/rideSharing/share')
  shareRide(req, res)
});

app.use('/internal-test-api/auth', authRouter)
app.use('/internal-test-api/guest', guestRouter)
app.use('/internal-test-api/rides', accessMgr.checkToken, ridesRouter)
app.use('/internal-test-api/user', accessMgr.checkToken, userRouter)
app.use('/internal-test-api/notifications', accessMgr.checkToken, notificationsRouter)

httpServer.listen({ port: process.env.port, host: process.env.host }, () => {
  console.log(`Cycler running on port ${process.env.port}`)
})

module.exports = app