const mongoose = require('mongoose');
const ledgerModel = require('./ledger.model');

const accountSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"User is required for creating an account"],
        index:true
    },
    status:{
        type: String,
        enum:{
            values:[ "ACTIVE", "FROZEN", "CLOSED" ],
            message: "Status can be either ACTIVE,FROZEN and CLOSED"
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:[true,"Currency is required for creating an account"],
        default:"INR"
    }
},{timestamps:true})


accountSchema.index({user:1,status:1})

accountSchema.methods.getBalance = async function(){
    const result = await ledgerModel.aggregate([
        {$match:{account:this._id}},
        {
            $group:{
                _id:null,
                balance:{
                    $sum:{
                        $cond:[{
                            $eq:["$type","CREDIT"]
                        },"$amount",{
                            $multiply:["$amount",-1]
                        }]
                    }
                }
            }
        }
    ]);
    return result[0]?.balance || 0;
}

const accountModel = mongoose.model("account",accountSchema)

module.exports=accountModel;
