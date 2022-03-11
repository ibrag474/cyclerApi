const supported = [
    "2022.02.11",
    "2022.02.12",
    "2022.02.27",
    "2022.02.28",
    "2022.03.01"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}