import mongoose from 'mongoose'

import bcrypt from 'bcryptjs'
import { type } from 'node:os'
import { timeStamp } from 'node:console'

  const userSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:[true,"name is required"],
            trim:true,
        },
        email:{
            type:String,
            required:[true,"email is required"],
            unique:true,
            lowercase:true,
            trim:true,
        },
        password:{
            type:String,
            enum:["user","admin"],//Only these values are allowed. Nothing else. either user or admin
            default:"user",
        }
    },
    {
        timeStamps:true
    }
)


//Before saving user to database,
// check if password was changed.
// If password changed, hash it.
// Then continue saving.


userSchema.pre('save',async function (next){
    if(!this.isModified("password")) return next();

    this.password=await bcrypt.hash(this.password,12);

    next();
})


//Mongoose gives every schema a property called:

// schema.methods

// You use it to add your own custom functions to documents.


userSchema.methods.comparePassword=async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword,this.password)
    
}


const User = mongoose.model("User", userSchema);

export default User;