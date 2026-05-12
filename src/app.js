import express from 'express'
import cookieParser from 'cookie-parser'
import cors from "cors"

const app=express()

app.use(cors({
     origin:process.env.CORS_ORIGIN,  //from where we can accept the frontend requests//
     credentials:true
}))

app.use(express.json({limit:"16kb"})) //to read the json data sent from client//
app.use(express.urlencoded({extended:true,limit:"16KB"}))
app.use(express.static("public"))
app.use(cookieParser())


//import routes//
import  userRouter from './routes/user.routes.js'

//routes declaration//

/*we use app.get when we are writing routes and controller in the same file , but here we have separated all these,so now router
 will be decalred using middlewares
 
 when the url is /users it goes to userRouter , there we have defined more routes like /register,therefore the url will become /users/register
 */

 app.use("/api/v1/users",userRouter)
 //http://localhost:3000/api/v1/users/register


export {app}