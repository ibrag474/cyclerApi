const express = require('express')
const router = express.Router()
const accessMgr = require('../utils/accessManager/accessManager')

const gdprController = require('../controllers/gdprController')

router.get("/user_data_download_token", accessMgr.checkToken, gdprController.createDataDownloadToken)

router.get("/userData", gdprController.getAllUserData)

module.exports = router