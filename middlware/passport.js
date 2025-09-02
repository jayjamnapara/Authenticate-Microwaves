const user = require('../model/Authentication.Model')
const passport = require("passport");
const LocalStrategy = require('passport-local').Strategy
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');

const passportLogin = (passport) => {
    passport.use(new LocalStrategy({
        usernameField: "name",
        passwordField: "passwordHash"
    }, async (name, passwordHash, done) => {
        console.log(name, passwordHash);
        try {
            let Data = await user.findOne({ name: name });
            const isMatch = await bcrypt.compare(passwordHash, Data.passwordHash);
            console.log(Data)
            if (!Data) {
                return done(null, false);
            }
            else if (!isMatch) {
                return done(null, false);
            }
            else {
                done(null, Data, { message: "Successfully Login......." });
            }

        }
        catch (err) {
            return done(err);
        }
    }));

    //google strategy
    passport.use(new GoogleStrategy({
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.SECRET_ID,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                //find user if already exist in DB
                let exitingUser = await user.findOne({ googleId: profile.id });
                if (exitingUser) {
                    return done(null, exitingUser);
                }
                //if not create user
                const newUser = new user({
                    googleId: profile.id,
                    name: profile.displayName,
                    email: profile.emails[0].value,
                });
                await newUser.save();   // ✅ works, adds record to DB
                return done(null, newUser);

            }
            catch (err) {
                done(err, null)
            }
        }
    ))

    //seralize 
    passport.serializeUser((User, done) => {
        return done(null, User._id);
    })

    //deseralize 
    passport.deserializeUser(async (id, done) => {
        try {
            const User_id = await user.findById(id);
            return done(null, User_id);
        }
        catch (err) {
            return done(err);
        }
    })
}

//without session not goes home page
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    return res.redirect('/login');
}

module.exports = { passportLogin, isAuthenticated }