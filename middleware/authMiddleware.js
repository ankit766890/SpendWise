const jwt=require("jsonwebtoken");
const mongoose = require("mongoose");

function authenticateToken(req, res, next) {
    const authHeader = req.get("Authorization");
    if(!authHeader){
        return res.status(401).json({
            success:false,
            message:"Authentication token required"
        })
    }
    const parts = authHeader.trim().split(/\s+/);
    const [scheme ,token] = parts;
    if(scheme.toLowerCase() !== "bearer" || !token || parts.length!==2){
        return res.status(401).json({
            success: false,
            message: "Invalid authorization header"
        });
    }
    try{
        const decode=jwt.verify(token,process.env.JWT_SECRET,{
            algorithms:["HS256"]
        });
        if (!decode ||
            Array.isArray(decode) ||
            typeof decode !== "object" ||
            typeof decode.sub !== "string" ||
            !mongoose.isObjectIdOrHexString(decode.sub) ||
            !Number.isFinite(decode.exp)
            ){
            return res.status(401).json({
                success: false,
                message: "Unauthorised"
            });
        }
        req.user={id:decode.sub};
    }
    catch(error){
        if(error.name==="TokenExpiredError"){
            return res.status(401).json({
                success:false,
                message:"Token Expired, Please login again"
            });
        }
        if(error.name==="JsonWebTokenError"){
            return res.status(401).json({
                success:false,
                message:"Invalid authentication token"
            });
        }
        if(error.name==="NotBeforeError"){
            return res.status(401).json({
                success:false,
                message:"Invalid authentication token"
            });
        }
        console.error("Authentication failed:", error.name);
        return res.status(500).json({
            success:false,
            message:"Authentication failed"
        });
    }
    next();
}

module.exports=authenticateToken;