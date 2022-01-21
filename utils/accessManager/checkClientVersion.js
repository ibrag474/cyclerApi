const supported = [
    "2022.01.13",
    "2022.01.16",
    "2022.01.20",
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}