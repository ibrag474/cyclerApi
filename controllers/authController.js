const authModel = require('../models/authModel')
const { checkProperties } = require('../utils/checkProperties')

const strings = {
    lt: {
        postedPage: "Puslapis sėkmingai paskelbtas.",
        postedRecord: "Įrašas sėkmingai paskelbtas.",
        postedTranslation: "Įrašo vertimas sėkmingai paskelbtas.",
        addedRecordToPage: "Įrašas sėkmingai pridėtas.",
        deletedRecordFromPage: "Įrašas sėkmingai pašalintas.",
        errPostPage: "Puslapio sukurti nepavyko.",
        errPostRecord: "Įrašo sukurti nepavyko.",
        errLoadRecords: "Failed to load records.",
        deletedPostPage: "Puslapis sėkmingai ištrintas.",
        deletedRecord: "Įrašas sėkmingai ištrintas.",
        errDeletePostPage: "Puslapio ištrinti nepavyko.",
        errDeleteRecord: "Įrašo ištrinti nepavyko.",
        noProps: "Trūksta parametrų.",
        errSearchRecord: "Nepavyko nieko rasti.",
        changedRecordsOrderOnPage: "Įrašų eilės tvarka sėkmingai pakeista.",
        errLoadImages: "Nepavyko atsiųsti paveikslėlių.",
        errPostImages: "Nepavyko įkelti paveikslėlių.",
        postedImages: "Paveikslėliai įkelti sėkmingai.",
        deletedImages: "Paveikslėliai ištrinti sėkmingai.",
        errDeleteImages: "Nepavyko ištrinti paveikslėlių.",
        postedMapPoint: "Žemėlapio taškas pridėtas sėkmingai.",
        deletedMapPoint: "Žemėlapio taškas ištrintas sėkmingai.",
        errPost: "Išsaugoti nepavyko.",
        errDelete: "Failed to delete.",
        accCreated: "Nauja paskyra sėkmingai sukurta.",
        accNotCreated: "Naujos paskyros sukurti nepavyko.",
        accActivated: "Naudotojo paskyra aktyvuota.",
        accNotActivated: "Naujos naudotojo paskyros aktyvuoti nepavyko.",
        addEvent: "Įvykis pridėtas.",
        errAddEvent: "Įvykio pridėti nepavyko.",
        addedNewEvent: "Paskelbtas naujas įvykis",
        deletedEvent: "Renginis sėkmingai ištrintas.",
        errDelEvent: "Renginio ištrinti nepavyko."
    },
    en: {
        postedPage: "Page posted successfully.",
        postedRecord: "Record posted successfully.",
        postedTranslation: "Record translation posted successfully.",
        addedRecordToPage: "Record added successfully.",
        deletedRecordFromPage: "Record removed from page successfully.",
        errPostPage: "Failed to post page.",
        errPostRecord: "Failed to post record.",
        errLoadRecords: "Failed to load records.", 
        deletedPostPage: "Page deleted successfully.",
        deletedRecord: "Record deleted successfully.",
        errDeletePostPage: "Failed to delete page.",
        errDeleteRecord: "Failed to delete record.",
        noProps: "Missing properties.",
        errSearchRecord: "Failed to perform search.",
        changedRecordsOrderOnPage: "Changed records order on page.",
        errLoadImages: "Failed to load images.",
        errPostImages: "Failed to upload images.",
        postedImages: "Images uploaded successfully",
        deletedImages: "Images deleted successfully",
        errDeleteImages: "Failed to delete images.",
        postedMapPoint: "Map point added successfully.",
        deletedMapPoint: "Map point deleted successfully.",
        errPost: "Failed to save.",
        errDelete: "Failed to delete.",
        accCreated: "New user created successfully.",
        accNotCreated: "Failed to create new user.",
        accActivated: "New user account activated successfully.",
        accNotActivated: "Failed to activate a new user account.",
        addEvent: "Event added successfully.",
        errAddEvent: "Failed to add event.",
        addedNewEvent: "A new event has been announced",
        deletedEvent: "Event deleted succesfully.",
        errDelEvent: "Failed to delete an event."
    }
}

exports.login = (req, res) => {
    const lang = req.headers.lang || 'en'
    const json = req.body
    const props = ["userid", "password"]
    if (checkProperties(props, json)) {
        authModel.login(lang, json)
            .then(response => {
                res.json({
                    "success": {
                        'message': 'Logged in successfully.',
                        'token': response
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(401).json({
                    "error": {
                        "message": "Failed to login.",
                    }
                })
            })
    } else {
        res.status(400).json({ error: { message: strings[lang].noProps } })
    }
}

exports.activateAccount = (req, res) => {
    const lang = req.headers.lang || 'en'
    const json = req.body
    const props = ["password", "code"]
    if (checkProperties(props, json)) {
        authModel.activateAccount(json)
            .then(() => {
                res.json({
                    success: {
                        message: strings[lang].accActivated
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(403).json({ error: { message: strings[lang].accNotActivated } })
            })
    } else {
        res.status(400).json({ error: { message: strings[lang].noProps } })
    }
}

exports.createNewAccount = (req, res) => {
    const lang = req.headers.lang || 'en'
    const json = req.body
    const props = ["userid", "name", "role"]
    if (checkProperties(props, json)) {
        authModel.createNewAccount(json)
            .then(link => {
                res.json({
                    success : {
                        message: strings[lang].accCreated,
                        userid: json.userid,
                        link: link
                    }
                })
            })
            .catch(err => {
                console.log(err)
                res.status(403).json({ error: { message: strings[lang].accNotCreated } })
            })
    } else {
        res.status(400).json({ error: { message: strings[lang].noProps } })
    }
}