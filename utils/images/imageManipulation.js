const sharp = require('sharp')
const fs = require('fs')

exports.resizeImages = (listOfImagesDirs, width) => {
    sharp.cache(false)
    listOfImagesDirs.forEach((dir) => {
        sharp(dir)
        .rotate()
        .resize(width)
        .toBuffer((err, buffer) => {
            if (!err) {
                fs.writeFile(dir, buffer, (err) => {
                    if (err) console.log(err)
                })
            } else {
                console.log(err)
            }
        })
    })
}