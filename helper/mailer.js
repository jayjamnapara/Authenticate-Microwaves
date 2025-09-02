const mailer = require('nodemailer');

const mail = () => {
    const transpoter = mailer.createTransport({
        service: "gmail",
        port: 465,
        secure: true,
        auth: {
            user: "jaygajjar2705@gmail.com",
            pass: "zsmnnpxxhrzhoosm"
        }
    })
    return transpoter
}

module.exports = { mail }