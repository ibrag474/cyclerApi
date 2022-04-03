const supported = [
    "2022.03.01",
    "2022.03.22",
    "2022.04.03",
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}
