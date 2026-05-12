import mongoose from "mongoose";

const subscriptionSchema=new mongoose.Schema({
    subscriber:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"//one who is subscribing is also a user
    },
    channel:{
         type:mongoose.Schema.Types.ObjectId,
          ref:"User"//the channel which is being subscribed is also a user
    }

},{timestamps:true})

export const Subscription=mongoose.model("Subscription",subscriptionSchema)