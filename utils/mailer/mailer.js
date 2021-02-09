const nodemailer = require('nodemailer')

function sendEmail(email) {
    transport = nodemailer.createTransport({
         host: 'localhost', 
         port: 25, 
         secure: false, 
         tls: { rejectUnauthorized: false } 
    })

    transport.sendMail({
        from: `No reply <noreply@${process.env.domain}>`,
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
    const confirmationEmailHTML = `<h3>Sveikiname, Jus sėkmingai užsiregistravote Cravitus</h3>
    <p>Beliko tik patvirtinti, kad savo el. paštą nurodydėte teisingai</p>
    <p>Kad užbaigtumėte registracijos procesą, paspauskite nuorodą esančią žemiau.</p>
    <a href="${process.env.protocol}://${process.env.domain}/auth/confirm?code=${code}">Patvirtinti el. pašto adresą</a>
    <p>Jeigu niekur nesiregistravote, nekrepkite dėmėsio į šį laišką.</p>
    <p>Pagarbiai,</p>
    <p>Cravitus komanda</p>`
    const confirmationEmailPlain = `Sveikiname, Jus sėkmingai užsiregistravote Cravitus\n
    Beliko tik patvirtinti, kad savo el. paštą nurodydėte teisingai\n
    Kad užbaigtumėte registracijos procesą, paspauskite nuorodą esančią žemiau.\n
    ${process.env.protocol}://${process.env.domain}/auth/confirm?code=${code}\n
    Jeigu niekur nesiregistravote, nekrepkite dėmėsio į šį laišką.\n
    Pagarbiai,\nCravitus komanda`
    sendEmail({receiver: email, subject: "El. pašto patvirtinimas", text: confirmationEmailPlain, html: confirmationEmailHTML})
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
    sendEmail({receiver: email, subject: "Slaptažodžio keitimas", text: confirmationEmailPlain, html: confirmationEmailHTML})
}
