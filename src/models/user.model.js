const mongoose =require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({

     name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        lowercase:true,
        unique:[true,"Email is already exist plese try a different email"],
        required:[true,"Email is requred"],
        match:[/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,"Please enter a valid email"],
        trim:true
    },
    password:{
        type:String,
        required:[true,"Enter a password"],
        minlength:[6,"Password should be more than 6 characters"],
        select:false
    },
    systemUser:{
        type:Boolean,
        default:false,
        select:false,
        immutable:true
    }
},{timestamps:true})


userSchema.pre("save",async function () {
        if(!this.isModified("password")){
            return
        }
         const hash = await bcrypt.hash(this.password,10);
         this.password = hash
         return
})

userSchema.methods.comparePassword = async function(password){
        return await bcrypt.compare(password,this.password);
}


module.exports= mongoose.model("user",userSchema);