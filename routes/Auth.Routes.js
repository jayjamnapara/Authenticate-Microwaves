const router = require("express");
const { Home, SignUp, SignUpPage, LoginPage, logout, GoogleLogin, Login, refreshToken, enableFactor, disableFactor, verifyOTP, settignPage, settingPage, verify } = require("../controller/Auth.Controller");
const { logged, isAuth, AuthToken } = require("../middlware/Authentication");
const { passportLogin, isAuthenticated } = require("../middlware/passport");
const passport = require("passport");

const Router = router();

Router.get("/",isAuth,Home);
Router.post('/signup', SignUp);

//passport login
// Router.post('/passport-local',passport.authenticate('local', 
// {
//     failureRedirect: '/login',
//     failureFlash: true
// }),PassportAuth)

// Login manually
Router.post('/login',logged,Login);
Router.post('/logout', logout);

//RefreshToken
Router.post("/refreshToken",AuthToken,refreshToken);

//google Oauth
Router.get('/auth/google', passport.authenticate("google", { scope: ["profile", "email"] }))
Router.get('/auth/google/callback',passport.authenticate("google",{ failureRedirect: "/login" }),GoogleLogin)

//2-Factor-Auth
Router.post("/enable-2FA",enableFactor);
Router.post("/disable-2FA", disableFactor);

//verifyOTP
Router.post('/verify', verifyOTP);

//render all the page here get
Router.get('/signup', SignUpPage);
Router.get('/login', LoginPage);
Router.get('/verify', verify);

module.exports = { Router }