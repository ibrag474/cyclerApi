exports.getPermission = (key, req, res, next) => {
    const permissions = req.user.permissions
    if (permissions.includes(key)) {
        next()
    } else {
        res.status(403).json({
            error: {
                message: "You don't have required permission."
            }
        })
    }
}