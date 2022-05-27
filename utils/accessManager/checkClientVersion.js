const supported = [
    "2022.04.23",
    "2022.05.19",
    "2022.05.25"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}
