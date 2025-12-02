import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        unique:true,
        lowercase:true,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    refreshTokens:[{token:String,createdAt:{type: String, default: Date.new}}]
},{timestamps:true});

const User = mongoose.model("user",UserSchema);

export default User;