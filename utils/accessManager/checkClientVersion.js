const supported = [
    "2022.01.21",
    "2022.02.04",
    "2022.02.062"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}