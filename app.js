const express=require("express");
const mongoose=require("mongoose");
const Transaction=require("./models/Transaction.js");
const app=express();
const port=5000;

app.use(express.static("public"));
app.use(express.json());

async function connectDB() {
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

app.post("/api/transactions",async(req,res)=>{
    const transaction=req.body;
    const validation = validateTransaction(transaction);
    if(!validation.success){
        return res.status(400).json({
            success:false,
            message:validation.message
        })
    };
    
    try{
        const savedTransaction = await Transaction.create(validation.data);
        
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
app.get("/api/transactions",async(req,res)=>{
    try{
        const transactions= await Transaction.find().sort({date:-1});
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

app.delete("/api/transactions/:id",async (req,res)=>{
    const id=req.params.id;
    if(!mongoose.isObjectIdOrHexString(id)){
        return res.status(400).json({
            success:false,
            message:"Invalid Transaction ID"
        });
    }
    try{
        const deletedTransaction=await Transaction.findByIdAndDelete(id);
        if(!deletedTransaction){
            res.status(404).json({
                success:false,
                message:"No Transaction found"
            });
            return;
        }
        console.log(deletedTransaction);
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

app.put("/api/transactions/:id",async(req,res)=>{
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
        const updatedTransaction=await Transaction.findByIdAndUpdate(id,validation.data,{ new: true, runValidators: true });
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

connectDB();
