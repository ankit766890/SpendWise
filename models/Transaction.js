const mongoose=require("mongoose");

const transactionSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    title:{
        type:String,
        required:true,
        trim:true,
        maxlength:100
    },
    amount:{
        type:Number,
        required:true,
        min:1,max:Number.MAX_SAFE_INTEGER,
        validate:{
            validator:function (value){
                return Number.isInteger(value);
            },
            message:"Amount value must be an Integer"
        }
    },
    type:{
        type:String,
        required:true,
        enum:["expense","income"]
    },
    category:{
        type:String,
        required:true,
        enum:["food","travel","shopping","education","bills","salary","others"]
    },
    date:{
        type:Date,
        required:true
    },
    description:{
        type:String,
        trim:true,
        maxlength:500,
        default:""
    }
},{
    timestamps:true
});
transactionSchema.index({
    userId: 1,
    date: -1
});


const Transaction=mongoose.model("Transaction",transactionSchema);
module.exports=Transaction;