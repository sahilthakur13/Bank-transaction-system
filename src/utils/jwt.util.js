const jwt = require("jsonwebtoken");


function jwtSign(payload) {
       try {
        const token = jwt.sign(payload,
        process.env.JWT_SECRET_KEY,
        {expiresIn:"7d"}
       )
       return token;
       } catch (error) {
        console.log("JWT signIn Error",error);
       return null;
       }
}

function jwtVerify(token){
        try{
            return  jwt.verify(token,process.env.JWT_SECRET_KEY);
        }catch(error){
            console.log("JWT verify error",error);
            return null;
        }    
}

module.exports={jwtSign,jwtVerify}