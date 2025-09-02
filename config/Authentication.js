const mongoose = require("mongoose")

mongoose.connect(process.env.MONGODB_URL);

const db = mongoose.connection;

db.on("connected", (err)=>{
    if(err){
        console.log("DataBase is not connected...",err);
        return false;
    }
    console.log("DataBase is Connected");
})

module.exports = { db }