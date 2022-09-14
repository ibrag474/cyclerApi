const supported = [
    "2022.07.01",
    "2022.08.07",
    "2022.08.15",
    "2022.08.24",
    "2022.09.02",
    "2022.09.09"
]

exports.isSupportedClientVersion = (clientVersion) => {
    if (!supported.includes(clientVersion)) {
        return false
    } else {
        return true
    }
}
