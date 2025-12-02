import User from "../model/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const Register = async(req,res) => {
    try {
        let {name,email,password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({message:"name,email and password are required!!"});
        }
        const isExist = await User.findOne({email});
        if(isExist){
            return res.status(401).json({message:"user already existed!!"})
        }
        const saltKey = await bcrypt.genSalt(12);
        const hash = await bcrypt.hash(password,saltKey);

        const user = await User.create({name,email,password:hash});
        return res.status(201).json({message:"user created!!",user});

        
    } catch (err) {
        console.log(err);
        return res.status(500).json({error:"internal server error!!"});
    }
}

const createAccessToken = (payload) => {
    return jwt.sign(payload,process.env.ACCESS_TOEKN_SCREATE_KEY,{expiresIn:"1m"})
}
const createRefreshToken = (payload) => {
    return jwt.sign(payload,process.env.REFRESH_TOKEN_SCREATE_KEY,{expiresIn:"7d"})
}

export const Login = async(req,res) => {
    try {
        let {email,password} = req.body;
        if(!email || !password){
            return res.status(400).json({message:"email and password are required!!"});
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({message:"user not found!!"});
        }
        const isPassword = await bcrypt.compare(password,user.password);
        if(!isPassword){
            return res.status(400).json({message:"password is invalid!!"});
        }
        let payload = {id:user._id,email:user.email};
        const accessToken = createAccessToken(payload);
        const refreshToken = createRefreshToken(payload);

        user.refreshTokens.push({"token":refreshToken});

        await user.save();

        return res.status(201).json({message:"login success!!",accessToken,refreshToken});
        
    } catch (err) {
        console.log(err);
        return res.status(500).json({error:"internal server error!!"});
    }
}

export const RefreshToken = async(req,res) => {
    try {
        let {refreshtoken} = req.body;

        if(!refreshtoken){
            return res.status(400).json({message:"Refresh token is required!!"});
        }

        jwt.verify(refreshtoken,process.env.REFRESH_TOKEN_SCREATE_KEY, async(err,payload) => {
            if(err){
                return res.status(401).json({message:"token is invailid!!"});
            }
            
            const user = await User.findById(payload.id);
            if(!user){
                return res.status(404).json({message:"user not found!!"});
            }

            const refreshtok = user.refreshTokens.find(t => t.token === refreshtoken);
            if(!refreshtok){
                return res.status(401).json({message:"Refresh token is not valid!!"});
            }

            user.refreshTokens = user.refreshTokens.filter(t => t.token !== refreshtok);

            const newpayload = {id:user._id,email:user.email};
            const newAccessToken = createAccessToken(newpayload);
            const newRefreshToken = createRefreshToken(newpayload);

            user.refreshTokens.push({"token":newRefreshToken});

            await user.save();

            return res.status(201).json({message:"RefreshToken success ",newAccessToken,newRefreshToken});
        })
        
    } catch (err) {
        console.log(err);
        return res.status(500).json({error:"internal server error!!"});
    }
} 


export const Logout = async(req,res) => {
    try {
        let {refreshtoken} = req.body;
        if(!refreshtoken){
            return res.status(400).json({message:"Refresh token is required!!"});
        }

        let payload;
        try {
            payload = jwt.verify(refreshtoken,process.env.REFRESH_TOKEN_SCREATE_KEY);
            
        } catch (error) {
            return res.status(200).json({message:"Logout successfully!"});
        }

        const user = await User.findById(payload.id);
        if(!user){
            return res.status(201).json({message:"logout success!"});
        }

        user.refreshTokens = user.refreshTokens.filter(t => t.token !== refreshtoken);
        
        await user.save();

        return res.status(201).json({message:"logout success token revoked!"});
    } catch (err) {
        console.log(err);
        return res.status(500).json({error:"internal server error!!"});
    }
} 