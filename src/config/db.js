const mongoose= require("mongoose");

async function dbConnection() {
    await mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("Mongodb is connected")
    })
    .catch((error)=>{
        console.log("Mongodb connection failed",error)
        process.exit(1);
    })
}

module.exports=dbConnection;