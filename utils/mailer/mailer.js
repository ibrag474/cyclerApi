const nodemailer = require('nodemailer')

/*
email:info@cyqler.com
pass:Cy6ler_inf0

email:noreply@cyqler.com
pass:Cy6ler_nor3play

IMAP
Incomming server: avetra.serveriai.lt
Incomming server port: (IMAP) prievadas: 993
Incomming server: SSL

Outgoing server: (SMTP): avetra.serveriai.lt
Outgoing server port: 465
Outgoing server: SSL
Outgoing server authentification: Yes
*/

function sendEmail(email) {
    transport = nodemailer.createTransport({
        host: 'avetra.serveriai.lt',
        port: 465,
        secure: true,
        auth: {
            user: "noreply@cyqler.com",
            pass: "Cy6ler_nor3play"
        }
    })

    transport.sendMail({
        from: `Cyqler <noreply@cyqler.com>`,
        to: email.receiver,
        subject: email.subject,
        text: email.text,
        html: email.html
    }, (err, info) => {
        if (err) {
            console.log(err)
        }
    })
}

exports.sendEmailConfirmationLink = (email, code) => {
    const confirmationEmailHTML = `<h3>Congratulations, you have successfully registered on Cyqler</h3>
    <p>Please confirm that you entered your e-mail address correctly.</p>
    <p>Click on the link below to complete the registration process.</p>
    <a href="${process.env.protocol}://${process.env.domain}/auth/confirm?code=${code}">Confirm my e-mail</a>
    <p>If you have not registered anywhere, please ignore this letter.</p>
    <p>Best wishes,</p>
    <p>Cyqler team</p>`
    const confirmationEmailPlain = `Congratulations, you have successfully registered on Cyqler\n
    Please confirm that you entered your e-mail address correctly.\n
    Click on the link below to complete the registration process.\n
    ${process.env.protocol}://${process.env.domain}/auth/confirm?code=${code}\n
    If you have not registered anywhere, please ignore this letter.\n
    Best wishes,\nCyqler team`
    sendEmail({ receiver: email, subject: "E-mail confirmation", text: confirmationEmailPlain, html: confirmationEmailHTML })
}

exports.sendPswdResetLink = (email, code) => {
    const confirmationEmailHTML = `<h3>Jus pradėjote slaptažodžio keitimo procesą</h3>
    <p>Kad užbaigtumėte slaptažodžio keitimo procesą, paspauskite nuorodą esančią žemiau.</p>
    <a href="${process.env.protocol}://${process.env.domain}/auth/reset-pswd?code=${code}">Nustatyti naują slaptažodį</a>
    <p>Pagarbiai,</p>
    <p>Cravitus komanda</p>`
    const confirmationEmailPlain = `Jus pradėjote slaptažodžio keitimo procesą\n
    Kad užbaigtumėte slaptažodžio keitimo procesą, paspauskite nuorodą esančią žemiau.\n
    ${process.env.protocol}://${process.env.domain}/auth/reset-pswd?code=${code}\n
    Pagarbiai,\n
    Cravitus komanda`
    sendEmail({ receiver: email, subject: "Slaptažodžio keitimas", text: confirmationEmailPlain, html: confirmationEmailHTML })
}
