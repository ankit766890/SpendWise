const safeMethods = ["GET", "HEAD", "OPTIONS"];
function csrfProtection(req,res,next){
    const mthd=req.method;
    const header=req.get("Origin");
    if(safeMethods.includes(mthd)){
        return next();
    }
    if(!header || header!==process.env.CLIENT_ORIGIN){
        return res.status(403).json({
            success:false,
            message:"Invalid request origin"
        });
    }
    next();
}

module.exports=csrfProtection;