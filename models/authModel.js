const db = require('../utils/db/db')
const pswdHash = require('../utils/hashPswd')
const { signAuthToken } = require('../utils/jwt/jwt')

exports.loginWithFacebook = (data, callback) => {
  data.email = data.email.toLowerCase()
  function login() {
    db.runQueryWithValuesAsync("SELECT id FROM users WHERE email = $1",
      [data.email])
      .then(res => {
        signAuthToken({ userid: res.rows[0].id }, null, (err, token) => {
          if (!err) {
            callback(null, token)
          }
        })
      })
  }
  db.runQueryWithValuesAsync('SELECT id FROM users WHERE email = $1',
    [data.email])
    .then(res => {
      if (res.rowCount == 1) {
        login()
      } else {
        //create account and login
        const newUserId = generateId()
        const queries = [
          {
            text: "INSERT INTO users (id, name, surname, email, reg_date) VALUES($1, $2, $3, $4, NOW())",
            values: [newUserId, data.first_name, data.last_name, data.email]
          },
          { text: "INSERT INTO user_auth (user_id) VALUES($1)", values: [newUserId] },
          {
            text: "INSERT INTO user_settings(user_id) VALUES($1)",
            values: [newUserId]
          }
        ]
        db.runTransactionsAsync(queries)
          .then(() => {
            login()
          })
          .catch(err => {
            console.log(err)
            callback("Failed to save information", null)
          })
      }
    })
}

exports.loginWithGoogle = async (idToken) => {
  let result = await new Promise(async (resolve, reject) => {
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.google_client_id);
    let payload = '';
    client.verifyIdToken({
      idToken: idToken,
      audience: [
        process.env.google_client_id_android,
        process.env.google_client_id_ios,
        process.env.google_client_id_expo_android,
        process.env.google_client_id_expo_ios
      ],
    })
      .then(ticket => {
        payload = ticket.getPayload();
        payload.email = payload.email.toLowerCase()
        function login() {
          db.runQueryWithValuesAsync("SELECT id FROM users WHERE email = $1",
            [payload.email])
            .then(res => {
              signAuthToken({ userid: res.rows[0].id }, null, (err, token) => {
                if (!err) {
                  resolve(token);
                } else {
                  reject(err)
                }
              })
            })
        }
        db.runQueryWithValuesAsync('SELECT id FROM users WHERE email = $1',
          [payload.email])
          .then(res => {
            if (res.rowCount == 1) {
              login()
            } else {
              //create account and login
              const newUserId = generateId()
              const queries = [
                {
                  text: "INSERT INTO users (id, name, surname, email, reg_date) VALUES($1, $2, $3, $4, NOW())",
                  values: [newUserId, payload.given_name, data.family_name, payload.email]
                },
                {
                  text: "INSERT INTO user_auth (user_id) VALUES($1)",
                  values: [newUserId]
                },
                {
                  text: "INSERT INTO user_settings(user_id) VALUES($1)",
                  values: [newUserId]
                }
              ]
              db.runTransactionsAsync(queries)
                .then(() => {
                  login()
                })
                .catch(err => {
                  console.log(err)
                  reject("Failed to save information")
                })
            }
          })
      })
      .catch(console.error);
  })
  return result;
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