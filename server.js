const express = require('express')
const bp = require('body-parser')
const cors = require('cors')
const app = express()
const httpServer = require("http").createServer(app)
const accessMgr = require('./utils/accessManager/accessManager')

const passport = require('passport')
const FacebookTokenStrategy = require('passport-facebook-token')

const authRouter = require('./routes/auth')
const ridesRouter = require('./routes/rides')
const userRouter = require('./routes/user')
const notificationsRouter = require('./routes/notifications')

app.use(bp.json({ limit: '50mb' }))
app.use(bp.urlencoded({ extended: false }))
app.use(cors())

passport.use(new FacebookTokenStrategy({
  clientID: process.env.facebook_client_id,
  clientSecret: process.env.facebook_client_secret,
}, function (accessToken, refreshToken, profile, done) {
  return done('', profile._json, '')
}
))

app.get('/', function (req, res) {
  res.sendFile('deepLink.html', { root: __dirname });
});

app.use('/auth', authRouter)
app.use('/rides', accessMgr.checkToken, ridesRouter)
app.use('/user', accessMgr.checkToken, userRouter)
app.use('/notifications', accessMgr.checkToken, notificationsRouter)

httpServer.listen({ port: process.env.port, host: process.env.host }, () => {
  console.log(`Cycler running on port ${process.env.port}`)
})

module.exports = app