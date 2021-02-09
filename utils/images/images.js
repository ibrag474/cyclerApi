const fs = require("fs")
const imagemin = require('imagemin');
const imageminMozjpeg = require('imagemin-mozjpeg')
const { resizeImages } = require('./imageManipulation')

class Images {
    constructor() {
        this.fileDir = '../ttrailFiles'
        //check if ttrailFiles exist and create directory for advert images
        if (fs.existsSync(this.fileDir)) {
            this.fileDir += '/images'
            if (!fs.existsSync(this.fileDir))
                fs.mkdirSync(this.fileDir)
        }
    }
    namespace() {
        /*
    loadImages(advertid, callback) {
        if (fs.existsSync(`${this.fileDir}/${advertid}`)) {
            const file_Dir = `${this.fileDir}/${advertid}`
            fs.readdir(file_Dir, (err, files) => {
                if (!err) {
                    files = files.filter(file => file !== "thumbnail.jpg")
                    let photos = files.map(file => {
                        const bitmap = fs.readFileSync(`${file_Dir}/${file}`)
                        return Buffer.from(bitmap).toString('base64')
                    })
                    callback(null, photos)
                } else {
                    console.log(err)
                    callback("Failed to load images.", null)
                }
            })
        } else {
            callback(null, [])
        }
    }

    loadImage(adverts, callback) {
        const advertsImg = adverts.map(advert => {
            const id = advert.advertid
            const file_Dir = `${this.fileDir}/${id}`
            if (fs.existsSync(file_Dir)
                && fs.readdirSync(file_Dir).length > 0) {
                if (fs.existsSync(`${file_Dir}/thumbnail.jpg`)) {
                    const bitmap = fs.readFileSync(`${file_Dir}/thumbnail.jpg`)
                    return Buffer.from(bitmap).toString('base64')
                } else {
                    const bitmap = fs.readFileSync(`${file_Dir}/0.jpg`)
                    return Buffer.from(bitmap).toString('base64')
                }
            } else {
                return null
            }
        })
        callback(advertsImg)
    }

    uploadImages(advertid, files) {
        if (!fs.existsSync(`${this.fileDir}/${advertid}`)) {
            files = files.slice(0, 8)
            fs.mkdir(this.fileDir + '/' + advertid, err => {
                if (!err) {
                    const imagesDir = this.fileDir + '/' + advertid
                    let files_to_compress_list = []
                    if (files != undefined) {
                        files.forEach((file, index) => {
                            files_to_compress_list.push(`${imagesDir}/${index}.jpg`)
                            if (index == 0) {
                                fs.writeFile(`${imagesDir}/thumbnail.jpg`, file, 'base64', err => {
                                    if (!err) {
                                        resizeImages([`${imagesDir}/thumbnail.jpg`], 320)
                                    } else {
                                        console.log(err)
                                    }
                                })
                            }
                            fs.writeFile(`${imagesDir}/${index}.jpg`, file, 'base64', err => {
                                if (!err) {

                                } else {
                                    console.log(err)
                                }
                            })
                        })
                        compress(imagesDir, files_to_compress_list)
                            .then(() => {
                                resizeImages(files_to_compress_list, 1000)
                            })
                    }
                } else {
                    console.log(error)
                }
            });
        }
    }

    uploadMoreImages(advertid, files, callback) {
        const imagesDir = `${this.fileDir}/${advertid}`
        if (!fs.existsSync(imagesDir)) {
            fs.mkdir(this.fileDir + '/' + advertid, err => {
                addImages()
            })
        } else {
            addImages()
        }
        function addImages() {
            fs.readdir(imagesDir, (err, existingfiles) => {
                existingfiles = existingfiles.filter(file => file !== "thumbnail.jpg")
                if (!err) {
                    if ((existingfiles.length + files.length) <= 8) {
                        let file_name = existingfiles.length
                        let files_to_compress_list = []
                        if (files != undefined) {
                            files.forEach(file => {
                                files_to_compress_list.push(`${imagesDir}/${file_name}.jpg`)
                                fs.writeFile(`${imagesDir}/${file_name}.jpg`, file, 'base64', err => {
                                    if (!err) {
                                    } else {
                                        console.log(err)
                                    }
                                })
                                file_name++
                            })
                            compress(imagesDir, files_to_compress_list)
                                .then(() => {
                                    if (existingfiles.length == 0) {
                                        fs.copyFile(`${imagesDir}/0.jpg`, `${imagesDir}/thumbnail.jpg`, (err) => {
                                            if (!err) {
                                                resizeImages([`${imagesDir}/thumbnail.jpg`], 320)
                                            } else {
                                                console.log(err)
                                            }
                                        })
                                    }
                                    resizeImages(files_to_compress_list, 1000)
                                })
                            callback(null)
                        } else {
                            callback("No files!")
                        }
                    } else {
                        callback("Limit of 8 uploaded images exceeded!")
                    }
                } else {
                    console.log(err)
                    callback("Unknown error occured.")
                }
            })
        }
    }

    deleteImages(advertid) {
        const delDir = `${this.fileDir}/${advertid}`
        fs.readdir(delDir, (err, files) => {
            if (!err) {
                if (files.length > 0) {
                    let fileNumber = files.length
                    files.forEach(file => {
                        fs.unlink(delDir + '/' + file, (err) => {
                            fileNumber--
                            if (!err) {
                                if (fileNumber == 0) {
                                    fs.rmdir(delDir, (err) => {
                                        if (err) console.log(err)
                                    })
                                }
                            } else {
                                console.log(err)
                            }
                        })
                    })
                } else {
                    fs.rmdir(delDir, (err) => {
                        if (err) console.log(err)
                    })
                }
            } else {
                console.log(err)
            }
        })
    }

    deleteImage(advertid, imgid, callback) {
        const file_Dir = `${this.fileDir}/${advertid}`
        fs.readdir(file_Dir, (err, files) => {
            files = files.filter(file => file !== "thumbnail.jpg")
            if (!err) {
                if (files.length == 1 && imgid == 0 && fs.existsSync(`${file_Dir}/thumbnail.jpg`)) {
                    fs.unlinkSync(`${file_Dir}/thumbnail.jpg`)
                }
                if (files.length > 0 && imgid < files.length) {
                    fs.unlink(file_Dir + '/' + files[imgid], (err) => {
                        if (!err) {
                            for (let i = imgid; i < files.length - 1; i++) {
                                fs.renameSync(`${file_Dir}/${i + 1}.jpg`, `${file_Dir}/${i}.jpg`)
                            }
                            if (imgid == 0 && fs.existsSync(`${file_Dir}/0.jpg`)) {
                                fs.copyFile(`${file_Dir}/0.jpg`, `${file_Dir}/thumbnail.jpg`, (err) => {
                                    if (!err) {
                                        resizeImages([`${file_Dir}/thumbnail.jpg`], 320)
                                    } else {
                                        console.log(err)
                                    }
                                })
                            }
                            callback(null)
                        } else {
                            console.log(err)
                            callback("Unable to delete image.")
                        }
                    })
                } else {
                    console.log(err)
                    callback("Invalid image id.")
                }
            } else {
                console.log(err)
                callback("Advert does not have any images")
            }
        })
    }

    reorderAdvertImages(advertid, order, callback) {
        if (fs.existsSync(`${this.fileDir}/${advertid}`)) {
            const file_Dir = `${this.fileDir}/${advertid}`
            const files = fs.readdirSync(file_Dir).filter(file => file !== "thumbnail.jpg")
            let success = true
            for (let key in order) {
                if (Number.isInteger(parseInt(key)) && Number.isInteger(order[key])) {
                    if (key < files.length && order[key] < files.length && order[key] != parseInt(key)) {
                        fs.renameSync(`${file_Dir}/${key}.jpg`, `${file_Dir}/${order[key]}.tmp`)
                        fs.renameSync(`${file_Dir}/${order[key]}.jpg`, `${file_Dir}/${key}.jpg`)
                        fs.renameSync(`${file_Dir}/${order[key]}.tmp`, `${file_Dir}/${order[key]}.jpg`)
                        if (order[key] == 0 || key == 0) {
                            fs.copyFile(`${file_Dir}/0.jpg`, `${file_Dir}/thumbnail.jpg`, (err) => {
                                if (!err) {
                                    resizeImages([`${file_Dir}/thumbnail.jpg`], 320)
                                } else {
                                    console.log(err)
                                }
                            })
                        }
                    } else {
                        success = false
                        callback("Invalid order specified!")
                    }
                } else {
                    success = false
                    callback("One of a keys is not an integer!")
                }
            }
            if (success) callback(null)
        } else {
            callback("This advert does not have images.")
        }
    }*/
    }

    loadImages(imageNames, callback) {
        if (fs.existsSync(`${this.fileDir}`)) {
            const file_Dir = `${this.fileDir}`
            fs.readdir(file_Dir, (err, files) => {
                if (!err) {
                    files = files.filter(file => imageNames.includes(file))
                    let photos = files.map(file => {
                        const bitmap = fs.readFileSync(`${file_Dir}/${file}`)
                        return {img: Buffer.from(bitmap).toString('base64'), name: file}
                    })
                    callback(photos)
                } else {
                    console.log(err)
                    callback([])
                }
            })
        } else {
            callback(null, [])
        }
    }

    uploadImages(imageIds, files) {
        const imagesDir = this.fileDir
        let files_to_compress_list = []
        if (files != undefined) {
            files.forEach((file, index) => {
                files_to_compress_list.push(`${imagesDir}/${imageIds[index]}.jpg`)
                fs.writeFileSync(`${imagesDir}/${imageIds[index]}.jpg`, file, 'base64')
            })
            compress(imagesDir, files_to_compress_list)
                .then(() => {
                    resizeImages(files_to_compress_list, 2000)
                })
        }
    }

    deleteImages(imageIds) {
        const delDir = this.fileDir
        fs.readdir(delDir, (err, files) => {
            if (!err) {
                if (files.length > 0) {
                    imageIds.forEach(img => {
                        fs.unlink(`${delDir}/${img}.jpg`, (err) => {
                            if (err) console.log(err)
                        })
                    })
                }
            } else {
                console.log(err)
            }
        })
    }
}

async function compress(filedir, files_to_compress_list) {
    const files = await imagemin(files_to_compress_list, {
        destination: filedir,
        plugins: [imageminMozjpeg({ quality: 85, progressive: true })]
    })
}

module.exports = {
    Images
}
