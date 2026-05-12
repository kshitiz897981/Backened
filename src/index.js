//require('dotenv').config({path: './env'})//

import dotenv from "dotenv"
import mongoose from "mongoose";
import { DB_NAME } from "./constants.js"
import connectDB from "./db/index.js";
import { app } from "./app.js";

dotenv.config({
  path:'./.env'
})
const port=process.env.PORT||8000

process.on("uncaughtException",(error)=>{
    console.error("UNCAUGHT EXCEPTION",error)
})

connectDB()
.then(()=>{
 app.listen(process.env.PORT || 8000,()=>{
    console.log(`App is listening on ${port}`)
 })
})
.catch((error)=>{
    console.error("MONGODB CONNECTION FAILED: ",error)
})











/* First approach to connect database

import express from 'express'
const app=express()

;(async()=>{
    try{
      await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`) //this func takes a string that is why backticks are used//
      process.on("uncaughtException",(error)=>{
        console.log("ERR: ",error)
        process.exit(1)
      })

      app.listen(process.env.PORT,()=>{
        console.log(`App is listening on port ${process.env.PORT}`);
      })
    }
    catch(error){
        console.error("ERROR: ",error)
        process.exit(1)
    }
}) ()

Second approach is done by creating index.js file in db and then function from there
    */