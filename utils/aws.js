var AWS = require('aws-sdk')

const BUCKET = 'cyclerbucket'
const REGION = 'eu-central-1'

AWS.config.update({
  accessKeyId: process.env.aws_access_key,
  secretAccessKey: process.env.aws_secret_key,
  region: REGION
})

var s3 = new AWS.S3()

exports.putObject = async (key, file) => {
  let result = await new Promise((resolve, reject) => {
    s3.putObject({
      Bucket: BUCKET,
      Body: file,
      Key: key
    })
      .promise()
      .then(response => {
        resolve()
      })
      .catch(err => {
        reject(err)
      })
  })
  return result
}

exports.deleteObject = async (key) => {
  let result = await new Promise((resolve, reject) => {
    s3.deleteObject({
      Bucket: BUCKET,
      Key: key
    })
      .promise()
      .then(res => {
        resolve(res)
      })
      .catch(err => {
        reject(err)
      })
  })
}

exports.deleteObjects = async (keys) => {
  let result = await new Promise((resolve, reject) => {
    const objects = keys.map(key => { return { Key: key } })
    s3.deleteObjects({
      Bucket: BUCKET,
      Delete: {
        Objects: objects
      }
    })
      .promise()
      .then(res => {
        resolve(res)
      })
      .catch(err => {
        reject(err)
      })
  })
}

exports.getObjectSignedUrl = (key) => {
  const url = s3.getSignedUrl("getObject", {
    Bucket: BUCKET,
    Key: key,
    Expires: 180
  })
  return url
}