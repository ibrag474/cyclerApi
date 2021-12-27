const supported = [
    "2021.10.26",
    "2021.10.27"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}