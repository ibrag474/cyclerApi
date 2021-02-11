const db = require('../utils/db/db')
const pswdHash = require('../utils/hashPswd')
const jwt = require('../utils/jwt/jwt')

exports.loginWithFacebook = (data, callback) => {
    data.email = data.email.toLowerCase()
    db.runQueryWithValues('SELECT userid FROM users WHERE email = $1',
      [data.email], (err, res) => {
        if (!err) {
          function login() {
            db.runQueryWithValues("SELECT id FROM users WHERE email = $1", [data.email], (err, res) => {
              jwt.signToken({ userid: res.rows[0].userid}, null, (err, token) => {
                if (!err) {
                  callback(null, token)
                }
              })
            })
          }
          if (res.rowCount == 1) {
            login()
            
          } else {
            //create account and login
            const newUserId = generateId()
            const queries = [
              { text: "INSERT INTO users (id, name, surname, email, regdate) VALUES($1, $2, $3, $4, NOW())",
              values: [newUserId, data.first_name, data.last_name, data.email] },
              { text: "INSERT INTO auth (user_id) VALUES($1)", values: [newUserId]},
            ]
            db.runTransactions(queries, (err, res) => {
              if (!err) {
                login()
              } else {
                console.log(err)
                callback("Failed to save information", null)
              }
            })
          }
        }
      })
  }

function generateId() {
    const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
    let result = ''
    for (let i = 0; i < 11; i++) {
        result += characters[Math.floor(Math.random() * Math.floor(63))]
    }
    return result
}

function generateActivationCode(userid) {
    const crypto = require('crypto')
    const hash = crypto.createHash('sha256')
        .update(userid.toString() + Date.now())
        .digest('hex')
    return hash
}