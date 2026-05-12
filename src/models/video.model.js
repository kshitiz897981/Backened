import mongoose from "mongoose";

//injected as a plugin in mongoose//
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema=new mongoose.Schema({
    videoFile:{
        type:String, //claudinary url//
        required:true
    },
    thumbnail:{
        type:String, //claudinary url//
        required:true
    },
    title:{
        type:String, 
        required:true
    },
    description:{
        type:String,
        required:true
    },
    duration:{
        type:Number, //duration will also be given by claudinary along with url//
        required:true
    },
    views:{
        type:Number,
        default:0
    },
    isPublished:{
        type:Boolean,
        daefault:true
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
},{timestamps:true})

videoSchema.plugin(mongooseAggregatePaginate)

export const Video=mongoose.model("Video",videoSchema)