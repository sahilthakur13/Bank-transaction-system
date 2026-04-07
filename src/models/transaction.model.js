const  mongoose = require("mongoose");


const transactionSchema = new mongoose.Schema({

    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Transaction must be associated with from user"],
        index:true
        
    },
     toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Transaction must be associated with to user"],
        index:true
        
    },
    status:{
        type:String,
        enum:{
            values:["PENDING","COMPLETED","FAILED","REVERSED"],
            message:"Status can be either PENDING , COMPLETE, FAILED or REVERSED"
        },
        default:"PENDING"   
    },
    amount:{
        type:Number,
        min:[0,"Amount cant be zero and negetive"],
        required:[true,"Amount is required"]
    },
    idemPotencyKey:{
        type:String,
        unique:true,
        index:true,
        required:[true,"IdemPotencyKey is required for creating a transsction"]
    }
},{timestamps:true})

const transactionModel = mongoose.model("transaction",transactionSchema);

module.exports=transactionModel;