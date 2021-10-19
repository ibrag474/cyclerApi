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
	const token = req.get('refreshToken')
	if (token != undefined) {
		decodeDeviceAuthToken(token, (err, decoded) => {
			if (!err) {
				req.refreshToken = decoded
				next()
			} else {
				res.status(401).json({
					error: {
						expired: true,
						tokenType: "REFRESH"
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