require("dotenv").config();
const app = require("./src/app");
const dbConnection = require("./src/config/db");


dbConnection();

app.listen(3000,()=>{
    console.log("Server started at 3000")
})