const { decodeDeviceAuthToken, decodeAccessToken } = require('../jwt/jwt')
exports.checkToken = (req, res, next) => {
	const token = req.get('token')
	if (token != undefined) {
		decodeAccessToken(token, (err, decoded) => {
			if (!err) {
				req.user = decoded
				next()
			} else {
				res.status(401).json({
					error: {
						expired: true,
						tokenType: "ACCESS"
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

	function returnTokenExpired(res) {
		res.status(401).json({
			error: {
				expired: true,
				tokenType: "REFRESH"
			}
		})
	}

	if (token != undefined) {
		decodeDeviceAuthToken(token, (err, decoded) => {
			if (!err) {
				runQueryWithValuesAsync("SELECT userid FROM device_auth_tokens WHERE id = $1", [decoded.id])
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