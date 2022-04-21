const { decodeDeviceAuthToken, decodeAccessToken } = require('../jwt/jwt')
const { isSupportedClientVersion } = require('./checkClientVersion')

exports.checkToken = (req, res, next) => {
	const token = req.get('token')
	const clientVersion = req.get('clientVersion')
	
	if (!isSupportedClientVersion(clientVersion)) {
		res.status(401).json({
			error: {
				expired: true,
				old_client: true,
				tokenType: "ACCESS"
			}
		})
		return
	}

	if (token != undefined) {
		decodeAccessToken(token, (err, decoded) => {
			if (!err) {
				req.user = decoded
				next()
			} else {
				res.status(401).json({
					error: {
						expired: true,
						tokenType: "ACCESS",
						message: "Your access token expired."
					}
				})
			}
		})
	} else {
		res.status(401).json({
			error: {
				message: 'No token.'
			}
		})
	}
}

exports.checkRefreshToken = (req, res, next) => {
	const { runQueryWithValuesAsync } = require("../db/db")
	const token = req.get('refreshToken')
	const clientVersion = req.get('clientVersion')

	function returnTokenExpired(res) {
		res.status(401).json({
			error: {
				expired: true,
				tokenType: "REFRESH"
			}
		})
	}

	if (!isSupportedClientVersion(clientVersion)) {
		res.status(401).json({
			error: {
				expired: true,
				old_client: true,
				tokenType: "REFRESH"
			}
		})
		return
	}

	if (token != undefined) {
		decodeDeviceAuthToken(token, (err, decoded) => {
			try {
				if (!err) {
					if (!Number.isInteger(decoded.id)) {
						returnTokenExpired(res)
						return
					}
					runQueryWithValuesAsync(
						"SELECT userid FROM device_auth_tokens WHERE id = $1 AND userid = $2",
						[decoded.id, decoded.userid]
					)
						.then(data => {
							if (data.rowCount == 1) {
								req.refreshToken = decoded
								next()
							} else {
								returnTokenExpired(res)
							}
						})
						.catch(dbErr => {
							console.log(dbErr)
							res.status(500).json({
								error: {
									message: 'Failed to validate token.'
								}
							})
						})
	
				} else {
					console.log(err)
					returnTokenExpired(res)
				}
			} catch (e) {
				console.info("<CATCHED EXCEPTION>", e, "</CATCHED EXCEPTION>")
				returnTokenExpired(res)
			}
		})
	} else {
		res.status(401).json({
			error: {
				message: 'No token.'
			}
		})
	}
}