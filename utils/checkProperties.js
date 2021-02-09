exports.checkProperties = (props, toCheck) => {
    let good = true
    if (toCheck != null) {
        props.forEach(prop => {
            if (!toCheck.hasOwnProperty(prop)) {
                good = false
            }
        });
    } else {
        good = false
    }
    return good
}