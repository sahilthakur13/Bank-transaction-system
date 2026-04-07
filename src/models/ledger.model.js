const mongoose = require("mongoose");


const ledgerSchema = new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Account must be associated with ledger"],
        immutable:true,
        index:true
    },
    amount:{
        type:Number,
        required:[true,"Amount must be associated with ledger"],
        immutable:true,
        index:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required:[true,"Transaction must be associated with ledger"],
        immutable:true,
        index:true
    },
    type:{
        type:String,
        enum:{
            values:["DEBIT","CREDIT"],   
        },
        required:[true,"Type must be associated with ledger"],
        immutable:true
    }
},{timestamps:true})

function preventLedgerModification(){
    throw new Error("Ledger is immutable and cant be modify");
}

ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("updateOne", preventLedgerModification);
ledgerSchema.pre("updateMany", preventLedgerModification);

ledgerSchema.pre("deleteOne", { document: false, query: true }, preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);

ledgerSchema.pre("findOneAndReplace", preventLedgerModification);

module.exports = mongoose.model("ledger",ledgerSchema);

