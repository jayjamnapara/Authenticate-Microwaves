const express = require("express");
const dotenv = require("dotenv")
dotenv.config();

const session = require("express-session");
const cookie = require("cookie-parser");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { db } = require("./config/Authentication");
const { Router } = require("./routes/Auth.Routes");
const { passportLogin } = require("./middlware/passport");
const passport = require("passport");
passportLogin(passport)


const app = express();
const PORT = process.env.PORT || 4040

app.use(session({
    secret: "private",
    resave: false,
    saveUninitialized: false,
    cookie:{
        httpOnly: true,
        maxAge: 8640000 // 1 day
    }
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookie());
app.use(morgan('dev'))
app.use(express.urlencoded());
app.use(express.json());
app.set("view engine", "ejs")
app.set('views',__dirname+'/views')
app.use(express.static(__dirname+'/public'))

//window rate limiter 
const limier = rateLimit({ windowMs: 15 * 60 * 1000, max: 100});
app.use(limier)

app.get('/health', (req, res) => res.json({ ok: true }))
app.use("/", Router)
app.listen(PORT, (err) => {
    if (err) {
        console.error("server is not running..", err);
        return false;
    }
    console.log(`server is running on PORT:  http://localhost:${PORT}`);
})