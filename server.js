const express = require('express')
const cors = require('cors')
const app = express()
const httpServer = require("http").createServer(app)
const accessMgr = require('./utils/accessManager/accessManager')

const passport = require('passport')
const FacebookTokenStrategy = require('passport-facebook-token')

const shareRouter = require('./routes/share')
const authRouter = require('./routes/auth')
const guestRouter = require('./routes/guest')
const ridesRouter = require('./routes/rides')
const userRouter = require('./routes/user')
const gdprRouter = require('./routes/gdpr')
const notificationsRouter = require('./routes/notifications')
const organizationRouter = require('./routes/organizations')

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

app.get('/api/', function (req, res) {
  res.sendFile('deepLink.html', { root: __dirname });
})

app.use('/api/share', shareRouter);
app.use('/api/auth', authRouter)
app.use('/api/rides', accessMgr.checkToken, ridesRouter)
app.use('/api/user', accessMgr.checkToken, userRouter)
app.use('/api/notifications', accessMgr.checkToken, notificationsRouter)
app.use('/api/guest', guestRouter)
app.use("/api/gdpr", gdprRouter)
app.use("/api/organizations", accessMgr.checkToken, organizationRouter)

httpServer.listen({ port: process.env.port, host: process.env.host }, () => {
  console.log(`Cycler running on port ${process.env.port}`)
})

module.exports = app
