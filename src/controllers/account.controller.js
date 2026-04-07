const accountModel = require("../models/account.model");    

async function accountCreate(req,res){
    const user = req.user;

    const userAccount= await accountModel.create({
        user:user._id
    }) 

    return res.status(201).json({
        message:"Account is created successfully",
        userAccount
    })
}

async function getUserAccount(req,res){
    const account = await accountModel.findOne({user:req.user._id}).populate("user" ,"name email systemUser")
    return res.status(200).json({
        message:"User Account data fetch",
        account
    })
} 

async function getAccountBalance(req,res){
    const {accountId}=req.params;
    console.log("account id",accountId);
    console.log("req.user._id",req.user._id)
    const account = await accountModel.findOne({
        _id:accountId,
        user:req.user._id
    });

    if(!account){
        return res.status(400).json({
            message:"Account is Invalid or not found",
            success:false
        })
    }
    const balance = await account.getBalance();

    return res.status(200).json({
        message:"Balance fetch successfully",
        balance,
        account
    })
}

module.exports={
    accountCreate,
    getUserAccount,
    getAccountBalance
}