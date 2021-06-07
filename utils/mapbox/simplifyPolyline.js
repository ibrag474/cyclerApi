const Simplify = require('simplify-js')

exports.simplify = (pointArray) => {
    const formattedPointObjArray = []
    console.log(pointArray.length)
    for (let i = 0; i < pointArray.length; i += 2) {
        formattedPointObjArray.push({ x: pointArray[i], y: pointArray[i+1] })
    }
    const simplified = Simplify(formattedPointObjArray, 0.00001)
    const simplifiedPointArray = []
    simplified.forEach(point => {
        simplifiedPointArray.push(point.x)
        simplifiedPointArray.push(point.y)
    })
    return simplifiedPointArray
}

exports.simplifyMapBoxFormat = (pointArray) => {
    const formattedPointObjArray = []
    for (let i = 0; i < pointArray.length; i++) {
        formattedPointObjArray.push({ x: pointArray[i][0], y: pointArray[i][1] })
    }
    const simplified = Simplify(formattedPointObjArray, 0.0001)
    const simplifiedPointArray = []
    simplified.forEach(point => {
        simplifiedPointArray.push([ point.x, point.y ])
    })
    return simplifiedPointArray
}