require("dotenv").config();
const jwt = require("jsonwebtoken");
const express=require("express");
const mongoose=require("mongoose");
const Transaction=require("./models/Transaction.js");
const bcrypt=require("bcrypt");
const User=require("./models/User.js");
const authenticateToken=require("./middleware/authMiddleware.js");
const csrfProtection=require("./middleware/csrfProtection.js");
const cookieParser = require("cookie-parser");
const app=express();
const port=5000;

const secretRegex = /^[a-fA-F0-9]{64}$/;
if(!secretRegex.test(process.env.JWT_SECRET) || process.env.JWT_EXPIRES_IN!=="1h"){
    console.error("Invalid JWT configuration");
    process.exit(1);
}

try{
    const url = new URL(process.env.CLIENT_ORIGIN);
    if(url.protocol !== "http:" && url.protocol !== "https:"){
        throw new Error("Invalid protocol");
    }
    if(url.origin!==process.env.CLIENT_ORIGIN){
        throw new Error("Invalid CLIENT_ORIGIN");
    }
    if(process.env.NODE_ENV==="production" && url.protocol!=="https:"){
        throw new Error("Insecure Protocol");
    }
}
catch(error){
    console.error("Invalid CLIENT_ORIGIN configuration");
    process.exit(1);
}

function generateToken(userId) {
    const payload={
        sub:userId.toString()
    };
    const token= jwt.sign(payload,process.env.JWT_SECRET,{
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN});
    return token;
}

app.use(express.static("public"));
app.use(csrfProtection);
app.use(express.json());
app.use(cookieParser());

async function connectDB(){
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/spendwise");
        console.log("Database Connected Succesfully");
        app.listen(port,()=>console.log(`Server Started at Port ${port}`));
    }
    catch(error) {
        console.log(error.message);
        process.exit(1);
    }
}

app.get("/api/health",(req,res)=>{
    console.log("Health API called");
    res.json({
        "success": true,
        "message": "SpendWise API is running"
    })
});

const allowedTypes=["income","expense"];
const allowedCategories = ["food","travel","shopping","education","bills","salary","others"];

function validateTransaction(transaction){
    if (!transaction || Array.isArray(transaction) || typeof transaction!=="object") {
        return {
            success: false,
            message: "Invalid request body"
        };
    }

    const {title, amount, type, category, date, description} = transaction;
    if(!Number.isFinite(amount) || amount<=0){
        return {
            success:false,
            message:"Invalid amount"
        };
    }
    const amountInPaise = Math.round(amount * 100);
    if(amountInPaise/100 !==amount || amountInPaise>Number.MAX_SAFE_INTEGER){
        return {
            success:false,
            message:"Invalid Amount"
        };
    }

    if(typeof title!=="string" || title.trim().length===0 || title.trim().length>100){
        return {
            success:false,
            message:"Invalid title"
        };
    }
    if(!allowedTypes.includes(type) || !allowedCategories.includes(category)){
        return {
            success:false,
            message:"Invalid Type or Category"
        };
    }
    
    if(typeof date!=="string" || date.trim().length===0 || Number.isNaN(new Date(date).getTime())){
        return{
            success:false,
            message:"Invalid Date"
        };
    }
    const parsedDate = new Date(date);
    if(parsedDate.toISOString().split("T")[0]!==date){
        return {
            success:false,
            message:"Invalid Date"
        };
    }

    if (description!==undefined && (typeof description!=="string" || description.length>500)) {
        return {
            success:false,
            message:"Invalid Description"
        };
    }
    return{
        success: true,
        data: {
            title:title.trim(),
            amount:amountInPaise,
            type,
            category,
            date:parsedDate,
            description:description ??""
        }
    };
}

app.post("/api/transactions", authenticateToken, async(req,res)=>{
    const transaction=req.body;
    const validation = validateTransaction(transaction);
    if(!validation.success){
        return res.status(400).json({
            success:false,
            message:validation.message
        })
    };
    
    try{
        const savedTransaction = await Transaction.create({...validation.data,userId: req.user.id});
        
        res.status(201).json({
            success:true,
            message:"Transaction created successfully",
            data:savedTransaction
        });
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Failed to save Transaction"
        });
    }
    
});
app.get("/api/transactions", authenticateToken ,async(req,res)=>{
    try{
        const transactions= await Transaction.find({ userId: req.user.id }).sort({date:-1});
        return res.status(200).json({
            success:true,
            message:"Transactions fetched successfully",
            data:transactions
        });
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Failed to fetch transactions"
        });
    }
    
});

app.delete("/api/transactions/:id", authenticateToken,async (req,res)=>{
    const id=req.params.id;
    if(!mongoose.isObjectIdOrHexString(id)){
        return res.status(400).json({
            success:false,
            message:"Invalid Transaction ID"
        });
    }
    try{
        const deletedTransaction=await  Transaction.findOneAndDelete({_id: id,userId: req.user.id});
        if(!deletedTransaction){
            res.status(404).json({
                success:false,
                message:"No Transaction found"
            });
            return;
        }
        res.status(200).json({
            success:true,
            message:"Transaction deleted successfully",
            data:deletedTransaction
        });
        return;
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Failed to delete transactions"
        });
    }

});

app.put("/api/transactions/:id", authenticateToken ,async(req,res)=>{
    const id=req.params.id;
    const transaction=req.body;
    if(!mongoose.isObjectIdOrHexString(id)){
        return res.status(400).json({
            success:false,
            message:"Invalid Transaction ID"
        });
    }
    const validation=validateTransaction(transaction);
    if(!validation.success){
        return res.status(400).json({
            success:false,
            message:validation.message
        })
    };
    try{
        const updatedTransaction=await Transaction.findOneAndUpdate({_id:id,userId: req.user.id},validation.data,{ new: true, runValidators: true });
        if(!updatedTransaction){
            return res.status(404).json({
                success:false,
                message:"Transaction not found"
            });
        }
        return res.status(200).json({
            success:true,
            message:"Transaction Updated Successfully",
            data:updatedTransaction
        });

    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Failed to Update Transaction"
        });
    }
});

function validateRegistration(body){
    if (!body || Array.isArray(body) || typeof body!=="object") {
        return {
            success: false,
            message: "Invalid request body"
        };
    }
    const {name,email,password}=body;
    const emailRagex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(typeof name!=="string" || name.trim().length<2 || name.trim().length>50){
        return {
            success:false,
            message:"Invalid Name"
        };
    }
    if(typeof email!=="string" || !emailRagex.test(email.trim()) || email.trim().length>254){
        return {
            success:false,
            message:"Invalid Email"
        };
    }
    if(typeof password!=="string" || password.length<8 || Buffer.byteLength(password, "utf8")>72){
        return {
            success:false,
            message:"Invalid Password"
        };
    }
    return null;
}

function validateLogin(body) {
    if (!body || Array.isArray(body) || typeof body!=="object") {
        return {
            success: false,
            message: "Invalid request body"
        };
    }

    const {email,password}=body;
    const emailRagex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(typeof email!=="string" || email.trim().length>254 || !emailRagex.test(email.trim())){
        return {
            success:false,
            message:"Invalid email"
        }
    }

    if(typeof password!=="string" || password.length===0 || Buffer.byteLength(password, "utf8")>72){
        return {
            success:false,
            message:"Invalid password"
        }
    }

    return null;
}

app.post("/api/auth/register",async(req,res)=>{
    try{
        const validationError=validateRegistration(req.body);
        if(validationError){
            return res.status(400).json({
                success:false,
                message:validationError.message
            });
        }
        const {name,email,password}=req.body;
        const normalizedName=name.trim();
        const normalizedEmail=email.trim().toLowerCase();
        const existingUser= await User.findOne({email:normalizedEmail});
        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"Email already registered"
            });
        }
        const passwordHash= await bcrypt.hash(password,12);
        const newUser= await User.create({
            name:normalizedName,
            email:normalizedEmail,
            passwordHash
        });
        return res.status(201).json({
            success:true,
            message:"User created successfully",
            data: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    }
    catch(error){
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"Email already registered",
            });
        }
        console.error("Registration failed:", error.name, error.code);
        console.error("Registration failed:", error.message);
        return res.status(500).json({
            success:false,
            message:"Registration failed",
        });
    }
});

app.post("/api/auth/login",async(req,res)=>{
    try{
        const validationError=validateLogin(req.body);
        if(validationError){
            return res.status(400).json({
                success:false,
                message:validationError.message
            });
        }
        const {email,password}=req.body;
        const normalizedEmail=email.trim().toLowerCase();
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+passwordHash");

        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid Email or Password"
            });
        }
        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );
        if(!isPasswordValid){
            return res.status(401).json({
                success:false,
                message:"Invalid Email or Password"
            })
        }
        const token=generateToken(user._id);
        res.cookie("token",token,{
            httpOnly:true,
            secure:process.env.NODE_ENV === "production",
            sameSite:"strict",
            maxAge:3600*1000,
            path:"/"
        });
        return res.status(200).json({
            success:true,
            message:"Login Successful",
            data:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        });
    }
    catch(error){
        console.error("Login failed :",error.name, error.code);
        return res.status(500).json({
            success:false,
            message:"Login Failed"
        });
    }
});

app.post("/api/auth/logout",(req,res)=>{
    res.clearCookie("token",{
        httpOnly:true,
        secure:process.env.NODE_ENV === "production",
        sameSite:"strict",
        path:"/"
    });
    return res.status(200).json({
        success:true,
        message:"Logout successful"
    });
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
    try{
        const userId=req.user.id;
        const user= await User.findById(userId);
        if(!user){
            return res.status(401).json({
                success:false,
                message:"User no longer exists"
            });
        }
        return res.status(200).json({
            success:true,
            data:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        });
    }
    catch(error){
        console.error("Profile retrieval failed:", error.name, error.code);
        return res.status(500).json({
            success:false,
            message:"Profile retrieval failed"
        });
    }
});

app.get("/api/analytics/summary",authenticateToken, async(req,res)=>{
    try{
        const userId=new mongoose.Types.ObjectId(req.user.id);
        const result= await Transaction.aggregate([
            {
                $match: {userId}
            },
            {
                $group:{
                    _id:null,
                    totalIncome:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","income"]},
                                "$amount",
                                0
                            ]
                        }
                    },
                    incomeCount:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","income"]},
                                1,
                                0
                            ]
                        }
                    },
                    totalExpense:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","expense"]},
                                "$amount",
                                0
                            ]
                        }
                    },
                    expenseCount:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","expense"]},
                                1,
                                0
                            ]
                        }
                    },
                    transactionCount:{
                        $sum:1
                    }
                }
            },
            {
                $project:{
                    _id:0,
                    totalIncome:1,
                    totalExpense:1,
                    incomeCount:1,
                    expenseCount:1,
                    transactionCount:1,
                    balance:{$subtract:["$totalIncome","$totalExpense"]}
                }
            }
        ]);
        const summary=result[0] ?? {
            totalIncome:0,
            totalExpense:0,
            incomeCount:0,
            expenseCount:0,
            transactionCount:0,
            balance:0
        };
        return res.status(200).json({
            success:true,
            data:summary
        });
    }
    catch(error){
        console.error("Analytics summary failed:", error.name);
        return res.status(500).json({
            success:false,
            message:"Something went wrong"
        });
    }
});

app.get("/api/analytics/categories",authenticateToken, async(req,res)=>{
    try{
        const userId= new mongoose.Types.ObjectId(req.user.id);
        const result= await Transaction.aggregate([
            {
                $match:{
                    userId,
                    type:"expense"
                }
            },
            {
                $group:{
                    _id: "$category",
                    totalExpense:{
                        $sum:"$amount"
                    },
                    transactionCount:{
                        $sum:1
                    }
                }
            },
            {
                $sort:{
                    totalExpense:-1,
                    _id:1
                }
            },
            {
                $project:{
                    _id: 0,
                    category: "$_id",
                    totalExpense: 1,
                    transactionCount: 1
                }
            }
        ]);
        return res.status(200).json({
            success:true,
            data:result
        });
    }
    catch(error){
        console.error("Category summary failed:", error.name);
        return res.status(500).json({
            success:false,
            message:"Something went wrong"
        });
    }
});

app.get("/api/analytics/monthly",authenticateToken,async (req,res)=>{
    try{
        const userId= new mongoose.Types.ObjectId(req.user.id);
        const result= await Transaction.aggregate([
            {
                $match:{
                    userId
                }
            },
            {
                $group:{
                    _id:{
                        $dateToString:{
                        format:"%Y-%m",
                        date:"$date",
                        timezone:"UTC"
                        }
                    },
                    totalIncome:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","income"]},
                                "$amount",
                                0
                            ]
                        }
                    },
                    totalExpense:{
                        $sum:{
                            $cond:[
                                {$eq:["$type","expense"]},
                                "$amount",
                                0
                            ]
                        }
                    }

                }
            },
            {
                $sort:{
                    _id:1
                }
            },
            {
                $project:{
                    _id:0,
                    month:"$_id",
                    totalIncome:1,
                    totalExpense:1,
                    balance:{$subtract:["$totalIncome","$totalExpense"]}
                }
            }
        ]);
        return res.status(200).json({
            success:true,
            data:result
        });
    }
    catch(error){
        console.error("Monthly summary failed:",error.name);
        return res.status(500).json({
            success:false,
            message:"Something went wrong"
        });
    }
});

connectDB();
