const supported = [
    "2022.02.11",
    "2022.02.12"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}