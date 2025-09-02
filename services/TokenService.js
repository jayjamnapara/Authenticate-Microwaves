const jwt = require('jsonwebtoken');

const signAccessToken = (user) => {
    return jwt.sign(
        { userId: user._id, email: user.email},
        process.env.ACCESS_SCRECT, 
        { expiresIn: '1h' }
    )
}

const signRefreshToken = (user) => {
    return jwt.sign(
        { userId: user._id, tokenVerison: user.tokenVerison },
        process.env.REFERSH_SECRET,
        { expiresIn: '7d' }

    )
}

const verifyAccess = (token) => {
    return jwt.verify(token, signAccessToken);
}

const verifyRefresh = (token) => {  
    return jwt.verify(token, signRefreshToken);
}

module.exports = { signAccessToken, signRefreshToken, verifyAccess, verifyRefresh }