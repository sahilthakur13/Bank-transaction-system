const userModel = require("../models/user.model");
const emailService = require("../services/email.service");
const blacklistTokenModel = require("../models/tokenBlacklist.model")
const jwt = require("jsonwebtoken")
const { jwtSign } = require("../utils/jwt.util");

/**
 * - POST userRegisterController 
 * - /api/auth/reguster
 */

async function userRegisterController(req,res) {
    const {name,email,password} = req.body;

    const isEmailExists = await userModel.findOne({
        email
    })
    if(isEmailExists){
        return res.status(422).json({
            message:"Email already exist",
            success:false
        })
    }

    const user = await userModel.create({
        name,email,password
    }) 
    const token = jwtSign({id:user._id})

    res.cookie("token",token,{
        httpOnly:true,
        secure:false // in production its true
    });

     res.status(201).json({
        user:{
            _id:user._id,
            name:user.name,
            email:user.email
        },
        token
    })

   return await emailService.sendEmailRegistedUser(user.email,user.name);
}

/**
 * - POST userLoginController 
 * - /api/auth/reguster
 */

async function userLoginController(req,res){
    const {email,password}= req.body;

    const user = await userModel.findOne({email}).select("+password");

    if(!user){
        return res.status(404).json({
            message:"Email or password is invalid",
            status:"failed"
        })
    }

    const isPassword = await user.comparePassword(password);

     if(!isPassword){
        return res.status(404).json({
            message:"Email or password is invalid",
            status:"failed"
        })
    }

    const token = jwtSign({id:user._id});

    res.cookie("token",token,{
        httpOnly:true,
        secure:false // in production its true
    });
    return res.status(200).json({
        message:"User is login successfully",
        user:{
            id:user._id,
            name:user.name,
            email:user.email
        },
        token
    })

}


async function userLogoutController(req,res){
    const token = req.cookies?.token || req.headers.authorization.split(" ")[1];

    if(!token){
        return res.status(400).json({
            message:"Unauthorized"
        })
    }
    const decoded = jwt.decode(token);
    console.log(decoded);
    await blacklistTokenModel.create({
        token:token,
        expiresAt: new Date(decoded.exp * 1000)
    })

    res.clearCookie("token");
    return res.status(200).json({
        message:"User is logout successfully"
    })
}
module.exports={userRegisterController,userLoginController,userLogoutController};