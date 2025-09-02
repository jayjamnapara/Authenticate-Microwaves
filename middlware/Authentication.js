const { verifyAccess } = require("../services/TokenService");

const isAuth = (req, res, next) => {
    if (req.session && req.session.User) {
        //in session user have
        return next();
    }
    return res.redirect('/login');
}

//check login status brfore login router 
const logged = (req, res, next) => {
    if (req.session && req.session.User) {
        //user have already to direct redirect home page
        return res.redirect('/')
    }
    return next();
}

//refresh token middleware
const AuthToken = (req, res, next)=>{
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; //bearer Token
    
    if(!token) return res.status(401).send("No Token Provide.");

    try{
        const decode = verifyAccess(token);
        req.user = decode;
        next();
    }
    catch(err){
        return res.status(403).send("Invalid Expired Token....");
    }
}

module.exports = {
    logged,
    isAuth,
    AuthToken
}