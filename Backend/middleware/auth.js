import jwt from "jsonwebtoken"

const auth = async(req,res,next) => {
    try {
        let authHeader = req.headers.authrization;
        if(!authHeader){
            return res.status(401).json({message:"token is invalid!!"});
        }
        const token = authHeader.split(" ")[1];
        if(!token){
            return res.status(401).json({message:"token is expired!!"})
        }

        jwt.verify(token,process.env.ACCESS_TOEKN_SCREATE_KEY,async(err,payload) => {
            if(err){
                return res.status(400).json({message:"token is invalid!!"});
            }
            req.user = payload;
            next()
        })
        
    } catch (err) {
        console.log(err);
        return res.status(500).json({error:"internal server error!!"});
    }
}

export default auth;