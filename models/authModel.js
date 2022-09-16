const db = require('../utils/db/db')
const pswdHash = require('../utils/hashPswd')
const { signDeviceAuthToken, signAccessToken } = require('../utils/jwt/jwt')
const { generateId } = require('../utils/genId')

const DEFAULT_USER_SETTINGS = {
  "push": true,
  "team": true,
  "email": false,
  "pushEvents": true,
  "emailEvents": false,
  "newRideNotif": {
    "bikeType": null,
    "avgSpdLow": null,
    "groupType": null,
    "avgSpdHigh": null,
    "wattsKgLow": null,
    "rideDateLow": null,
    "rideTimeLow": null,
    "wattsKgHigh": null,
    "maxStartDist": 100,
    "rideDateHigh": null,
    "rideTimeHigh": null,
    "preferedDistLow": null,
    "preferedDistHigh": null
  },
  "pushMessages": false,
  "pushNewRides": true,
  "emailMessages": false,
  "emailNewRides": false,
  "teamPromotions": false,
  "pushFriendRides": true,
  "emailFriendRides": false,
  "pushNewUserInRide": true,
  "emailNewUserInRide": false
}

exports.loginWithFacebook = (userData, body, callback) => {
  if (typeof userData.email === 'string' || userData.email instanceof String) {
    userData.email = userData.email.toLowerCase()
  } else {
    callback("Email address is not provided.", null)
  }
  checkUserAccount(userData.email)
    .then(status => {
      if (status === "REGISTERED") {
        login(userData.email, body.modelName)
          .then(token => callback(false, token)).catch(err => callback(true, "Failed to login"))
      } else if (status === "UNREGISTERED") {
        const data
          = { name: userData.first_name, surname: userData.last_name, email: userData.email }
        createNewAccount(data)
          .then(() => {
            login(userData.email, body.modelName)
              .then(token => callback(false, token)).catch(err => callback(true, "Failed to login"))
          })
          .catch(err => {
            console.log(err)
            callback("Failed to save information", null)
          })
      } else if (status === "DELETED") {
        callback("Your account is deleted.", null)
      }
    })
}

exports.authGoogleFit = async (data) => {
  const GoogleFitOauth = require("../utils/google")
  let promise = await new Promise(async (resolve, reject) => {
    const googleFitOauth = new GoogleFitOauth()
    const tokens = await googleFitOauth.getTokens(data.code)
    db.runQueryWithValuesAsync(
      "INSERT INTO google_tokens (userid, refresh_token) VALUES ($1, $2) \
      ON CONFLICT (userid) DO UPDATE SET refresh_token = $2",
      [data.user.userid, tokens.refresh_token]
    )
    .then(() => {
      resolve()
    }) 
    .catch(err => {
      reject({ code: "storeTokenFail", msg: "Failed to store token", exception: err })
    })
    
  })
  return promise
}

exports.getGoogleFitAuthLink = async () => {
  const GoogleFitOauth = require("../utils/google")
  let promise = await new Promise((resolve, reject) => {
    const googleFitOauth = new GoogleFitOauth()
    resolve(googleFitOauth.getAuthUrl())
  })
  return promise
}

exports.loginWithGoogle = async (body) => {
  let result = await new Promise((resolve, reject) => {
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.google_client_id);
    let payload = '';
    client.verifyIdToken({
      idToken: body.idToken,
      audience: [
        process.env.google_client_id_android,
        process.env.google_client_id_ios,
        process.env.google_client_id_expo_android,
        process.env.google_client_id_expo_ios,
        process.env.expo_client_id
      ],
    })
      .then(ticket => {
        payload = ticket.getPayload();
        if (typeof payload.email === 'string' || payload.email instanceof String) {
          payload.email = payload.email.toLowerCase()
        } else {
          reject("Email address is not provided.")
        }
        checkUserAccount(payload.email)
          .then(status => {
            if (status === "REGISTERED") {
              login(payload.email, body.modelName)
                .then(token => resolve(token)).catch(err => reject("Failed to login"))
            } else if (status === "UNREGISTERED") {
              const userData
                = { name: payload.given_name, surname: payload.family_name, email: payload.email }
              createNewAccount(userData)
                .then(() => {
                  login(payload.email, body.modelName)
                    .then(token => resolve(token)).catch(err => reject("Failed to login"))
                })
                .catch(err => {
                  console.log(err)
                  reject("Failed to save information")
                })
            } else if (status === "DELETED") {
              reject("Your account is deleted.")
            }
          })
      })
      .catch(console.error);
  })
  return result;
}

exports.loginWithApple = async (body) => {
  const { verifyAppleIDToken } = require("../utils/jwt/verifyAppleSignInJWT")
  let result = await new Promise(async (resolve, reject) => {
    const payload = await verifyAppleIDToken(body.token)
      .catch(err => {
        reject(err)
      })
    checkUserAccount(payload.email)
      .then(status => {
        if (status === "REGISTERED") {
          login(payload.email, body.modelName)
            .then(token => resolve(token)).catch(err => reject("Failed to login"))
        } else if (status === "UNREGISTERED") {
          const userData
            = { name: body.givenName, surname: body.familyName, email: payload.email }
          createNewAccount(userData)
            .then(() => {
              login(payload.email, body.modelName)
                .then(token => resolve(token))
                .catch(err => {
                  console.log(err); reject("Failed to login")
                })
            })
            .catch(err => {
              reject(err)
            })

        } else if (status === "DELETED") {
          reject("Your account is deleted.")
        }
      })
      .catch(err => console.error(err))
  })
  return result
}

exports.loginWithEmail = async (body) => {
  let promise = await new Promise(async (resolve, reject) => {
    checkUserAccount(body.email)
      .then(status => {
        if (status === "REGISTERED") {
          db.runQueryWithValuesAsync(
            "SELECT id, ua.password FROM users \
            INNER JOIN user_auth ua ON ua.user_id = id \
            WHERE email = $1",
            [body.email]
          )
            .then(async res => {
              if (res.rowCount == 1) {
                if (res.rows[0].password != null) {
                  const match = await pswdHash.compare(body.password, res.rows[0].password)
                  if (match) {
                    login(body.email, body.modelName)
                      .then(token => resolve(token))
                      .catch(err => {
                        reject({ code: "loginErr", msg: "Login failed.", err: err })
                      })
                  } else {
                    reject({ code: "pswdInvalid", msg: "Incorrect password." })
                  }
                } else {
                  reject({ code: "noPswd", msg: "No password, press \"FORGOT PASSWORD\" to create one." })
                }
              }
            })
            .catch(err => {
              reject({ code: "loginErr", msg: "Login failed.", err: err })
            })
        } else if (status == "INACTIVE") {
          reject({
            code: "accInactive",
            msg: "Your account is inactive, use link sent to your email address."
          })
        } else if (status === "DELETED") {
          reject({
            code: "accDeleted",
            msg: "Your account is deleted."
          })
        } else if (status === "UNREGISTERED") {
          reject({
            code: "noAcc",
            msg: "Email is not registered."
          })
        }
      })
      .catch(err => {
        reject({ code: "loginErr", msg: "Login failed.", err: err })
      })
  })
  return promise
}

async function checkUserAccount(email) {
  let result = await new Promise(async (resolve, reject) => {
    const user = await db.runQueryWithValuesAsync('SELECT id FROM users WHERE email = $1',
      [email]).catch(err => { console.log(err) })
    if (user.rowCount == 1) {
      const deletionRecord = await db.runQueryWithValuesAsync(
        'SELECT userid FROM account_deletion_queue WHERE userid = $1',
        [user.rows[0].id]
      ).catch(err => { console.log(err) })
      const activationOrResetCodeRecord = await db.runQueryWithValuesAsync(
        'SELECT userid FROM confirmation_codes WHERE userid = $1',
        [user.rows[0].id]
      ).catch(err => { console.log(err) })
      if (deletionRecord.rowCount == 0) {
        if (activationOrResetCodeRecord.rowCount == 0) {
          resolve("REGISTERED")
        } else {
          resolve("INACTIVE")
        }
      } else {
        resolve("DELETED")
      }
    } else {
      resolve("UNREGISTERED")
    }
  })
  return result
}

async function createNewAccount(data) {
  const promise = await new Promise(async (resolve, reject) => {
    const newUserId = generateId(11)
    const queries = [
      {
        text: "INSERT INTO users (id, name, surname, email, reg_date) VALUES($1, $2, $3, $4, NOW())",
        values: [newUserId, data.name, data.surname, data.email]
      },
      {
        text: "INSERT INTO user_auth (user_id) VALUES($1)",
        values: [newUserId]
      },
      {
        text: "INSERT INTO user_settings (user_id, prefs) VALUES($1, $2)",
        values: [newUserId, DEFAULT_USER_SETTINGS]
      }
    ]
    if (data.password !== undefined) {
      const hash = await pswdHash.hash(data.password)
      queries.splice(1, 1, {
        text: "INSERT INTO user_auth (user_id, password) VALUES($1, $2)",
        values: [newUserId, hash]
      })
    }
    db.runTransactionsAsync(queries)
      .then(() => {
        resolve(newUserId)
      })
      .catch(err => {
        console.log(err)
        reject("Failed to save information")
      })
  })
  return promise
}

async function login(email, modelName) {
  let result = await new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
      "SELECT u.id, COALESCE(MAX(d.id), 0)+1 AS next_token_id, \
        array(SELECT key FROM permissions ps WHERE ps.id IN \
        (SELECT unnest(rl.permissions))) AS permission_keys FROM users u \
        LEFT JOIN device_auth_tokens d ON u.id = d.userid \
        LEFT JOIN user_roles ur ON ur.user_id = u.id \
        LEFT JOIN roles rl ON rl.id = ur.role_id \
        WHERE u.email = $1 GROUP BY u.id, rl.permissions",
      [email])
      .then(async res => {
        const nextTokenId = res.rows[0].next_token_id
        const device_token_data = {
          userid: res.rows[0].id,
          modelName: modelName,
          id: nextTokenId,
        }
        let access_token_data = Object.assign({}, device_token_data)
        access_token_data.permissions = res.rows[0].permission_keys
        const refreshToken =
          await signDeviceAuthToken(device_token_data, null)
            .catch(err => { console.log("signDeviceAuthToken:", err); reject("Failed to login") })
        //add permissions only to access token, UPDATE access refresh function too!
        const accessToken =
          await signAccessToken(access_token_data)
            .catch(err => { console.log("signAccessToken:", err); reject("Failed to login") })
        db.runQueryWithValuesAsync(
          `INSERT INTO device_auth_tokens (userid, token_data, id, expires_at)`
          + `VALUES ($1, $2, $3, CAST(EXTRACT(epoch FROM NOW()) AS INT)+${process.env.device_jwt_expires_in})`,
          [res.rows[0].id, device_token_data, nextTokenId]
        )
          .then(() => {
            resolve({ refreshToken: refreshToken, accessToken: accessToken })
          })
          .catch(err => {
            console.log(err)
            reject("Failed to login")
          })
      })
  })
  return result
}

exports.deauthorizeDevice = async (user) => {
  let result = await new Promise((resolve, reject) => {
    const queries = [
      {
        text: "DELETE FROM device_auth_tokens WHERE id = $1 AND userid = $2",
        values: [user.id, user.userid]
      },
      {
        text: "DELETE FROM push_tokens WHERE device_id = $1 AND userid = $2",
        values: [user.id, user.userid]
      }
    ]
    db.runTransactionsAsync(queries)
      .then(res => {
        resolve()
      })
      .catch(err => {
        reject(err)
      })
  })
  return result;
}

exports.getAccessToken = async (refreshToken) => {
  let result = await new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
      "SELECT token_data, expires_at, \
        array(SELECT key FROM permissions ps WHERE ps.id IN \
        (SELECT unnest(rl.permissions))) AS permission_keys FROM device_auth_tokens dat \
        LEFT JOIN user_roles ur ON ur.user_id = $2 \
        LEFT JOIN roles rl ON rl.id = ur.role_id \
        WHERE dat.id = $1 AND dat.userid = $2 \
        GROUP BY dat.token_data, dat.expires_at, rl.permissions",
      [refreshToken.id, refreshToken.userid]
    )
      .then(async res => {
        if (res.rowCount == 1) {
          if (res.rows[0].expires_at >= Math.floor(Date.now() / 1000)) {
            let token_data = res.rows[0].token_data
            token_data.permissions = res.rows[0].permission_keys
            const accessToken = await signAccessToken(token_data)
              .catch(err => {
                reject({ code: "refreshFailed", err: err })
              })
            resolve(accessToken)
          } else {
            reject({ code: "tokenExpired", err: "Refresh token expired" })
          }
        } else {
          reject({ code: "tokenExpired", err: "Refresh token expired" })
        }
      })
      .catch(err => {
        reject({ code: "db", err: err })
      })
  })
  return result;
}

exports.register = async (userData) => {
  let promise = await new Promise(async (resolve, reject) => {
    userData.email = userData.email.toLowerCase()
    if (userData.password.length > 6) {
      db.runQueryWithValuesAsync('SELECT id FROM users WHERE email = $1',
        [userData.email])
        .then(res => {
          if (res.rowCount == 0) {
            createNewAccount(userData)
              .then(newUserId => {
                const confirmationCode = generateActivationCode(userData.email)
                db.runQueryWithValuesAsync(
                  "INSERT INTO confirmation_codes (userid, type, code, send_date) \
                VALUES ($1, $2, $3, NOW())",
                  [newUserId, 0, confirmationCode]
                )
                  .then(res1 => {
                    const mailer = require('../utils/mailer/mailer')
                    mailer.sendEmailConfirmationLink(userData.email, confirmationCode)
                    resolve()
                  })
                  .catch(err => {
                    console.log(err)
                    reject({
                      code: "failedStoreCode",
                      error: err
                    })
                  })
              })
              .catch(err => {
                reject(err)
              })
          } else {
            reject({ code: "emailRegistered" })
          }
        })
        .catch(err => {
          reject('Provided email is already in use.')
        })
    } else {
      reject("Password is too short.")
    }
  })
  return promise
}

exports.confirmEmail = async (code) => {
  let promise = await new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
      "SELECT userid, type, code FROM confirmation_codes WHERE code = $1 AND type = 0",
      [code]
    )
      .then(res => {
        if (res.rowCount == 1) {
          db.runQueryWithValuesAsync(
            "DELETE FROM confirmation_codes WHERE type = 0 AND userid = $1",
            [res.rows[0].userid]
          )
            .then(res1 => {
              resolve()
            })
            .catch(err => {
              reject({ code: "confirmationFailed", error: err })
            })
        } else {
          reject({ code: "confirmationExpired", error: undefined })
        }
      })
      .catch(err => {
        reject({ code: "confirmationFailed", error: err })
      })
  })
  return promise
}

exports.resendConfirmationEmail = (email) => {
  const promise = new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )
      .then(res => {
        if (res.rowCount == 1) {
          db.runQueryWithValuesAsync(
            "UPDATE confirmation_codes SET send_date = NOW() WHERE type = 0 \
            AND userid = $1 AND send_date < NOW() - INTERVAL '5 minutes' RETURNING code",
            [res.rows[0].id]
          )
            .then(res1 => {
              if (res1.rowCount == 1) {
                const mailer = require('../utils/mailer/mailer')
                mailer.sendEmailConfirmationLink(email, res1.rows[0].code)
                resolve("Email resent successfully.")
              } else {
                reject({ code: "resendInterval", msg: "Email can only be resent every 5 minutes." })
              }
            })
        } else {
          reject({ code: "emailNotFound", msg: "This email address is not registered." })
        }
      })
      .catch(err => {
        reject({ code: "dbError", msg: err })
      })
  })
  return promise
}

exports.forgotPassword = async (email) => {
  const promise = await new Promise((resolve, reject) => {
    db.runQueryWithValuesAsync(
      "SELECT id FROM users WHERE email = $1",
      [email]
    )
      .then(res => {
        if (res.rowCount == 1) {
          db.runQueryWithValuesAsync(
            "UPDATE confirmation_codes SET send_date = NOW() WHERE type = 1 \
            AND userid = $1 AND send_date < NOW() - INTERVAL '5 minutes' RETURNING code",
            [res.rows[0].id]
          )
            .then(res1 => {
              if (res1.rowCount == 1) {
                const mailer = require('../utils/mailer/mailer')
                mailer.sendPswdResetLink(email, res1.rows[0].code)
                resolve("Email sent successfully.")
              } else {
                const confirmationCode = generateActivationCode(email)
                db.runQueryWithValuesAsync(
                  "INSERT INTO confirmation_codes (userid, type, code, send_date) \
                  VALUES ($1, 1, $2, NOW()) RETURNING code", [res.rows[0].id, confirmationCode]
                )
                  .then(res2 => {
                    const mailer = require('../utils/mailer/mailer')
                    mailer.sendPswdResetLink(email, res2.rows[0].code)
                    resolve("Email resent successfully.")
                  })
                  .catch(err => {
                    if (err.code == "23505") {
                      reject({ code: "5minErr", msg: "Forgot password link can only be resent every 5 minutes." })
                    } else {
                      reject({ code: "resetCodeErr", msg: "Failed to create reset code", err: err })
                    }
                  })
              }
            })
            .catch(err => {
              reject({ code: "codeLoadErr", msg: "Failed to load code.", err: err })
            })
        } else {
          reject({ code: "noUser", msg: "No user found." })
        }
      })
      .catch(err => {
        reject({ code: "userLoadErr", msg: "Failed to load user.", err: err })
      })
  })
  return promise
}

exports.resetPassword = async (code, password) => {
  const promise = await new Promise(async (resolve, reject) => {
    const queries = [
      {
        text: "DELETE FROM confirmation_codes WHERE code = $1 AND type = 1",
        values: [code]
      },
      {
        text: "UPDATE user_auth SET password = $1 WHERE user_id = $2",
        values: [await pswdHash.hash(password)]
      }
    ]
    db.runQueryWithValuesAsync(
      "SELECT userid FROM confirmation_codes WHERE code = $1 AND type = 1",
      [code]
    )
      .then(res => {
        if (res.rowCount == 1) {
          queries[1].values.push(res.rows[0].userid)
          db.runTransactionsAsync(queries)
            .then(res1 => {
              resolve("Password reset successfully.")
            })
            .catch(err => {
              reject({ code: "resetFailed", msg: "Failed to reset password.", err: err })
            })
        } else {
          reject({ code: "codeNotFound", msg: "No code found.", err: err })
        }
      })
      .catch(err => {
        reject({ code: "resetFailed", msg: "Failed to reset password.", err: err })
      })
  })
  return promise
}

function generateActivationCode(userid) {
  const crypto = require('crypto')
  const hash = crypto.createHash('sha256')
    .update(userid.toString() + Date.now())
    .digest('hex')
  return hash
}