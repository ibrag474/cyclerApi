const { decodeAuthToken } = require('../jwt/jwt')

exports.checkToken = (req, res, next) => {
	const token = req.get('token')
	if (token != undefined) {
		decodeAuthToken(token, (err, decoded) => {
			if (!err) {
				req.user = decoded
				next()
			} else {
				res.status(401).json({
					error: {
						expired: true,
						message: 'Token expired.'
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