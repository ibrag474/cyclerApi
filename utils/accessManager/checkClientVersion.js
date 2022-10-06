const supported = [
    "2022.09.09",
    "2022.10.07"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}
