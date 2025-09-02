// const passport = require('passport');
const user = require('../model/Authentication.Model')
const bcrypt = require('bcryptjs');
const { signAccessToken, signRefreshToken, verifyRefresh } = require('../services/TokenService');
const { mail } = require('../helper/mailer');

const Home = async (req, res) => {
    try {
        let UserId = req.session.User.userData.id
        if (!UserId) {
            return res.status(500).send("User not found...");
        }
        //find user 
        let Data = await user.findById(UserId);
        if (!Data) {
            return res.status(500).send("Data is not Found.")
        }
        res.status(201).render("Home", { data: Data })
    }
    catch (err) {
        res.status(501).send('server error');
    }
}

//sign up page
const SignUp = async (req, res) => {
    try {
        //1 create user
        const Data = await user.create(req.body);

        //2 generate token 
        const accessToken = signAccessToken(Data);
        const refreshToken = signRefreshToken(Data);

        //3. send req token security httpOnly cookie
        res.cookie("jid", refreshToken, {
            httpOnly: true,
            secure: false //production true rakhna hai with htpps
        })

        //4. redirect Home
        return res.status(201).redirect('/');
    }
    catch (err) {
        console.error("signup error", err);
        res.status(501).send("server error");
    }
}

const SignUpPage = (req, res) => {
    res.render("signup")
}

let OTP;
let expireIn;

//login Page
const Login = async (req, res) => {
    try {
        const { email, passwordHash } = req.body;

        // 1. Find user
        const Data = await user.findOne({ email: email });
        if (!Data) {
            return res.redirect('/login?error=email');
        }

        // 2. Check password
        const isMatch = await bcrypt.compare(passwordHash, Data.passwordHash);
        if (!isMatch) {
            return res.redirect('/login?error=password');
        }

        // 3. Check if 2FA is enabled
        if (Data.twoFA && Data.twoFA.enabled === true) {
            // Generate OTP
            OTP = Math.floor(100000 + Math.random() * 900000);
            expireIn = Date.now() + 5 * 60 * 1000; // 5 min

            // Send OTP via email
            const mailer = mail();
            const mailoption = {
                from: "jaygajjar2705@gmail.com",
                to: email,
                subject: "2-Factor-Auth OTP verification",
                text: String(OTP)
            };

            mailer.sendMail(mailoption, (err, info) => {
                if (err) {
                    console.error("Mail error", err);
                    return res.status(500).send("Failed to send OTP Mail.");
                } else {
                    req.session.tempEmail = email;
                    console.log("Mail sent:", info.response);
                    return res.status(201).redirect('/verify');
                }
            });
            return;
        }

        // 4. If 2FA is disabled → Direct login
        const accessToken = signAccessToken(Data);
        const refreshToken = signRefreshToken(Data);

        res.cookie("jid", refreshToken, {
            httpOnly: true,
            secure: false, // in production use true
            sameSite: "strict",
            path: "/refreshToken"
        });

        req.session.User = {
            accessToken,
            userData: {
                id: Data._id,
                email: Data.email,
                name: Data.name,
                phone: Data.phone
            }
        };
        return res.redirect('/'); // ✅ Direct home
    } catch (err) {
        console.error("Server error", err);
        return res.status(500).send("Server error");
    }
};

const LoginPage = (req, res) => {
    res.render("Login");
}

const verifyOTP = async (req, res) => {
    try {
        const token = req.body.otp;
        // use Date.now() and check that current time is BEFORE expiry
        if (parseInt(token) === parseInt(OTP) && Date.now() < expireIn) {
            const Data = await user.findOne({ email: req.session.tempEmail });
            if (!Data) return res.status(400).send("User not found.");

            const accessToken = signAccessToken(Data);
            const refreshToken = signRefreshToken(Data);

            res.cookie("jid", refreshToken, {
                httpOnly: true,
                secure: false,
                sameSite: "strict",
                path: "/refreshToken"
            });

            req.session.User = {
                accessToken,
                userData: {
                    id: Data._id,
                    email: Data.email,
                    name: Data.name,
                    phone: Data.phone
                }
            };

            delete req.session.tempEmail;
            OTP = null;
            expireIn = null;

            return res.redirect('/');
        } else {
            return res.send('Invalid OTP or OTP expired');
        }
    } catch (err) {
        console.error("server error", err);
        return res.status(500).send("server error..");
    }
};

//verify page 
const verify = (req, res) => {
    res.render("verify");
}

const refreshToken = async (req, res) => {
    const Token = req.cookies.jid
    if (!Token) return res.send({ ok: true, accessToken: "" })

    let payload = null
    try {
        payload = verifyRefresh(Token)
    }
    catch (err) {
        return res.send({ ok: false, accessToken: "" })
    }

    const Data = await user.findById(payload.userId);
    if (!Data || Data.tokenVersion !== payload.tokenVersion) {
        return res.send({ ok: false, accessToken: "" })
    }

    //new refresh Token
    const newRefreshToken = signRefreshToken(Data);
    res.cookie("jid", newRefreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        path: "/refreshToken"
    });

    return res.json({ ok: true, accessToken: signAccessToken(Data) });
}

// const PassportAuth = (req, res) => {
//     res.redirect('/');
// }

// const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

// const googleCallBack = (req, res, next) => {
//     passport.authenticate("google", { failureRedirect: "/login" }, (err, user, info) => {
//         if (err) return next(err);
//         if (!user) return res.redirect("/login");

//         // yahan pe aap DB me user ko save kar sakte ho ya custom logic laga sakte ho
//         req.logIn(user, (err) => {
//             if (err) return next(err);
//             return res.redirect("/dashboard"); // login ke baad redirect
//         });
//     })(req, res, next);
// };

const GoogleLogin = (req, res) => {
    res.redirect("/")
}

// Enable 2FA
const enableFactor = async (req, res) => {
    try {
        const id = req.session.User.userData.id;
        if (!id) {
            return res.status(400).send("Invalid credential");
        }

        // find user By Id
        const User = await user.findById(id);
        if (!User) return res.status(404).send("User not found");

        User.twoFA.enabled = true;
        await User.save();

        res.redirect("/"); // redirect back to settings page
    } catch (err) {
        console.error("server error:", err);
        return res.status(500).send("server error", err);
    }
};

// Disable 2FA
const disableFactor = async (req, res) => {
    try {
        const id = req.session.User.userData.id;
        if (!id) {
            return res.status(400).send("Invalid credential");
        }

        // find user By Id
        const User = await user.findById(id);
        if (!User) return res.status(404).send("User not found");

        User.twoFA.enabled = false;
        await User.save();

        res.redirect("/"); // redirect back to settings page
    } catch (err) {
        console.error("server error:", err);
        return res.status(500).send("server error");
    }
};

// setting page render
const settingPage = (req, res) => {
    res.render("setting");
}
const logout = async (req, res) => {
    try {
        const userId = req.session?.User?.userData?.id;

        if (userId) {
            await user.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } })
        }

        req.session.destroy(() => {
            res.clearCookie("jid", { httpOnly: true, secure: false });
            res.clearCookie("connect.sid", { httpOnly: true, secure: false });
            return res.redirect("/login");
        });
    }
    catch (err) {
        console.error("server error", err);
        return res.status(500).send("failed to logout...");
    }
}

// const logout = (req, res) => {
//     req.logout(err => {
//         if (err) { return next }
//         req.session.destroy(err => {
//             if (err) {
//                 return res.send('failed to logout')
//             }
//             res.clearCookie("connect.sid")
//             res.redirect('/login')
//         })
//     }
//     )
// }

module.exports = {
    Home,
    SignUp,
    SignUpPage,
    Login,
    LoginPage,
    verify,
    refreshToken,
    // PassportAuth,
    // googleLogin,
    // googleCallBack,
    GoogleLogin,
    enableFactor,
    disableFactor,
    verifyOTP,
    settingPage,
    logout,
}