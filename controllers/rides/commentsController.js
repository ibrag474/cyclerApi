const commentsModel = require('../../models/rides/commentsModel')
const { checkProperties } = require('../../utils/checkProperties')

exports.getComments = (req, res) => {
    const json = req.query
    const props = ["rideId"]
    if (checkProperties(props, json)) {
        commentsModel.getComments(json)
            .then(comments => {
                res.json({
                    comments: comments
                })
            })
            .catch(err => {
                console.log(err)
                res.status(400).json({
                    "error": {
                        "message": "Failed to load comments.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }
}

exports.postComment = (req, res) => {
    const json = req.body
    json.user = req.user
    const props = ["rideId", "comment"]
    if (checkProperties(props, json)) {
        commentsModel.postComment(json)
            .then(() => {
                res.json({
                    success: {
                        message: "Comment posted successfully."
                    }
                })
            })
            .catch(err => {
                console.log(err)
                if (err.code !== undefined) {
                    res.status(400).json({
                        "error": {
                            "code": err.code,
                            "message": err.msg,
                        }
                    })
                } else {
                    res.status(400).json({
                        "error": {
                            "message": "Failed to post comment.",
                        }
                    })
                }
            })
    } else {
        res.status(400).json({ error: { message: "Trūksta parametrų" } })
    }
}