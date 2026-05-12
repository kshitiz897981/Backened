import {asyncHandler} from '../utils/asyncHandler.js'
import  {ApiError} from '../utils/ApiError.js'
import { User } from '../models/user.model.js'
import {uploadOnCloudinary} from '../utils/cloudinary.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'


/* in mongoDB data is always entered through objects
whenever user is created ,in response you always get the whole data you have sent therefore you have to remove password and other secure things from it
*/

const generateAccessAndRefreshTokens=async(userId)=>{
  try{
     const user=await User.findById(userId)
     const accessToken=user.generateAccessTokens()
     const refreshToken=user.generateRefreshTokens()

     //accesstoken is given to the user but refreshtoken is given to both user and db also so that user don't have to enter password every time
     user.refreshToken=refreshToken
     await user.save({validateBeforeSave:false}) //here we are just saving the refreshtoken , so no need to validate any other things bez mongoose models kick in every time you save anything inside db

     return {accessToken,refreshToken}
  }
  catch(error){
    throw new ApiError(500,"Something went wrong while generating refresh and access tokens")
  }
}

const registerUser=asyncHandler(async(req,res)=>{
   //get user details from frontend
   //validation-if any field is empty
   //check if user already exists through username or email
   //check for images and avatar
   //upload them to cloudinary and again check if avatar is uploaded
   //create user object-create entry in db
   //remove password and refreshtoken from response
   //check for user creation and if created return response

   //getting user details
  const {username,email,fullname,password} =req.body
 

  //validation-if any of the field is empty even after trimming, then return ApiError
  if(
     [fullname,password,email,username].some((field)=>
    field?.trim()==="")
  ){
     throw new ApiError(400,"All fields are required")
  }
//checking if user already exists 
  const existedUser=await User.findOne({
    $or:[{username},{email}]
  })
  if(existedUser){
    throw new ApiError(409,"User already exists")
  }

  //in avatar we have written maxCount:1 , that is why we can only access index[0]
  const avatarLocalPath=req.files?.avatar?.[0]?.path;

  //const coverImageLocalPath=req.files?.coverImage?.[0]?.path;
  let coverImageLocalPath; //Array.isArray() is a built-in JavaScript method used to check whether a value is an array or not.
  if(req.files&&Array.isArray(req.files.coverImage)&&req.files.coverImage.length>0){
    coverImageLocalPath=req.files.coverImage[0].path
  }

  //checking for avatar
  if(!avatarLocalPath){
    throw new ApiError(400,"Avatar file is required")
  }

   const avatar=await uploadOnCloudinary(avatarLocalPath)
   const coverImage=await uploadOnCloudinary(coverImageLocalPath)

   if(!avatar){
    throw new ApiError(400,"Avatar file is required")
   }

   //creating entry in db
   const user=await User.create({
    fullname,
    avatar:avatar.url,
    coverImage:coverImage?.url||"",
    email,
    password,
    username:username.toLowerCase()
   })

   //checking if the user is created bez if it is created mongodb will automatically create its id
   //and if the user is there , then we can remove password and things that we want to remove
   const createdUser=await User.findById(user._id).select(
    "-password -refreshToken"
   )

   if(!createdUser){
    throw new ApiError(500,"Something went wrong while registering the user")
   }

   //returning response
   return res.status(201).json(
    new ApiResponse(200,createdUser,"User registered successfully")
   )


})

const loginUser=asyncHandler(async(req,res)=>{
    //bring the data using req.body
    //check if the username or email is there or not
    //check if the account is created or not
    //match the password with db
    //if correct,generate access and refresh tokens
    //send thses token in cookies


    const {email,username,password}=req.body

    if(!username?.trim()&&!email?.trim()){
        throw ApiError(400,"username or email is required")
    }

    const existedUser=await User.findOne({
        $or:[{username},{email}]
    })

    if(!existedUser){
        throw new ApiError(404,"User doesn't exist")
    }

    //here don't use isPasswordCorrect func using User,bez it is a mongoose object and isPasswordCorrect is made by you so it is present in your user ie-existedUser
    const isPasswordValid=await existedUser.isPasswordCorrect(password)
    if(!isPasswordValid){
        throw new ApiError(401,"Invalid user credentials")
    }

    const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(existedUser._id)

    //here , your existedUser would have empty refreshtoken bez this object was before the generation of these tokens, so again you have to retrieve user from db to keep it insync with db
    const loggedInUser =await User.findById(existedUser._id).
    select("-password -refreshToken") //here we have removed token so that frontend cannot access it

    //now here the cookies are only modifiable through server
    const options={
      httpOnly:true,
      secure:true
    }

    //here we are sending token as httpOnly cookie so only server can use it for authentication
    return res.status(200).
    cookie("accessToken",accessToken,options).
    cookie("refreshToken",refreshToken,options).
    json(
      new ApiResponse(
        200,
        {
          user:loggedInUser,accessToken,refreshToken
        },
        "User logged in successfully"
      )
    )


})

//for logout ,you wouldnt be asking for any email or any other data from user, so to verify the user we will be using a middleware ,auth.middleware
const logOutUser=asyncHandler(async(req,res)=>{
 const user=await User.findByIdAndUpdate(
  req.user._id,
  {
    $set:{
      refreshToken:undefined //removing refreshtoken
    }
  },
  {
    new:true
  }
 )

  const options={
      httpOnly:true,
      secure:true
    }
 
    //dont send the values of token inside clearCookie
    return res.status(200).
    clearCookie("accessToken",options).
    clearCookie("refreshToken",options).
    json(
      new ApiResponse(
        200,{},"User logged out"
      )
    )
})

const refreshAccessToken=asyncHandler(async(req,res)=>{
  const incomingRefreshToken=req.cookies.refreshToken||req.body.refreshAccessToken
  if(!incomingRefreshToken){
    throw new ApiError(401,"Unauthorized request")
  }

  //keep in mind verify method here is not comparing token with db ,it is just ensuring its integrity and authenticity
  try {
    const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)//if token is valid,decoded payload is returned else an error is thrown
  
    const user=await User.findById(decodedToken?._id)
    if(!user){
      throw new ApiError(401,"Invalid refresh token")
    }
  
    if(incomingRefreshToken!==user?.refreshToken){
      throw new ApiError(401,"Refresh token is expired or used")
    }
  
    const options={
      httpOnly:true,
      secure:true
    }
  
    const{newAccessToken,newRefreshToken}=await generateAccessAndRefreshTokens(user._id)
    return res
    .status(200)
    .cookie("accessToke",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
      new ApiResponse(
        200,
        {
          accessToken:newAccessToken,
          refreshToken:newRefreshToken
        },
        "Access token refreshed successfully"
      )
    )
  } catch (error) {
    throw new ApiError(401,error?.message||"Invalid refresh token")
  }
})

const changeCurrentPassword=asyncHandler(async(req,res)=>{
  const {oldPassword,newPassword}=req.body //you will be taking old and new password for changing the password

  //here we are not using findByIdAndupdate bez then it will surpass our "pre" hook and our middleware will not run therefore we  have used user.save()
  const user=await User.findById(req.user._id)//we will be verifying the user through auth middleware
  const isPasswordCorrect=await user.isPasswordCorrect(oldPassword)

  if(!isPasswordCorrect){
    throw new ApiError(400,"Invalid password")
  }

  user.password=newPassword//if password is matched , save the new one in db
  await user.save({validateBeforeSave:false})

  return res.status(200)
  .json(new ApiResponse(200,{},"password changed successfully"))
    
  
})

//will be fetched through auth middleware
const getCurrentUser=asyncHandler(async(req,res)=>{
  return res
  .status(200)
  .json(new ApiResponse(200,req.user,"current user fetched successfully"))
})

//use patch method for this in route
const updateAccountDetails=asyncHandler(async(req,res)=>{
  const{fullname,email}=req.body

  if(!fullname||!email){
    throw new ApiError(400,"All fields are required")
  }

  const updatedUser=await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:
      {
      fullname:fullname,
      email
      }
    }
    ,
    {new:true}
  ).select("-password")

  return res.status(200).json(new ApiResponse(200,updatedUser,"Account details updated"))
})

 //TODO:delete old avatar
const updateUserAvatar=asyncHandler(async(req,res)=>{
  const avatarLocalPath=req.file?.path//it will be req.file , not req.files bez we are discussing about only one avatar ata time

  if(!avatarLocalPath){
    throw new ApiError(400,"Avatar file is missing")
  }

  const avatar=await uploadOnCloudinary(avatarLocalPath)

  if(!avatar.url){
    throw new ApiError(400,"Error while uploading avatar on cloudinary")
  }

 

  const user=await User.findByIdAndUpdate(req.user._id,
    {
      $set:{
        avatar:avatar.url
      }
    },
    {new:true}
  ).select("-password")

   return res.status(200).json(new ApiResponse(200,user,"Avatar successfully updated"))
})

 //TODO:delete old coverImage
const updateUserCoverImage=asyncHandler(async(req,res)=>{
  const coverImageLocalPath=req.file?.path//it will be req.file , not req.files bez we are discussing about only one avatar ata time

  if(!coverImageLocalPath){
    throw new ApiError(400,"CoverImage file is missing")
  }

  const coverImage=await uploadOnCloudinary(coverImageLocalPath)

  if(!coverImage.url){
    throw new ApiError(400,"Error while uploading coverImage on cloudinary")
  }

  const user=await User.findByIdAndUpdate(req.user._id,
    {
      $set:{
        coverImage:coverImage.url
      }
    },
    {new:true}
  ).select("-password")

   return res.status(200).json(new ApiResponse(200,user,"CoverImage successfully updated"))
})

//we get to the profile of a channel through url(/kshitiz or @kshitiz),so data here will be taken through params and not from body
const getUserChaneelProfile=asyncHandler(async(req,res)=>{
  const {username}=req.params
  if(!username?.trim()){
    throw new ApiError(400,"username is missing")
  }

  //for finding the subscribers of a channel,see the channel and vice versa (full explaination in copy)

  //this userId will be getting through auth middleware and this is us who is viewing someone's channel
  const userId = req.user?._id;


  //and with this we will be getting the details of the channel we are viewing
  //aggregate returns an array,so channel will be an array
  const channel=await User.aggregate([
    {
      //so match brings the details of channel through username
      $match:{
        username:username.toLowerCase() //filters document where document.username===username?.toLowerCase()
      }
    },{
      //here we are finding the subscribers of a channel
   
      $lookup:{
        from:"subscriptions", //dont write Subscription bez in db it will be stored as subscriptions
        localField:"_id",
        foreignField:"channel",
        as:"subscribers"
      }
    },
    //how many we have subscribed
    {
         //“For this user, find all documents in subscriptions where subscriber equals this user’s _id”
      $lookup:{
        from:"subscriptions",
        localField:"_id",            
        foreignField:"subscriber",
        as:"subscribedTo"
      }
    },{
      $addFields:{
        subscribersCount:{
          $size:"$subscribers"//here we are using $ bez now subscribers has become a field
        },
        channelsSubscribedToCount:{
         $size:"$subscribedTo"
        },
        //for the icon (subscribed or not),we will give true or false value to frontend on basis of which we can show subscribed or not
        isSubscribed:{
          $cond:{
              if:{$in:[userId,"$subscribers.subscriber"]},
              then:true,
              else:false
          }
        }
      }
    },
    {
      //it will give only selected things asked
      $project:{
        fullname:1,
        username:1,
        subscribersCount:1,
        channelsSubscribedToCount:1,
        isSubscribed:1,
        avatar:1,
        coverImage:1,
        email:1
      }
    }
  ])

  if(channel?.length){
   throw new ApiError(404,"channel does not exists")
  }

  return res.status(200)
  .json(new ApiResponse(200,channel[0],"User channel fetched successfully"))
})

const getWatchHistory=asyncHandler(async(req,res)=>{
  const user=await User.aggregate([
    {
      $match:{
        //in mongo db:
        // id is of type object id and req.user._id returns a string but MongoDB compares both value AND type, and _id is of type ObjectId, not string. -
        //  _id: ObjectId("65f1a2c9e4a8...") that is why only req.user._id is not used bez inside aggregation only mongoose rules are followed
        _id:new mongoose.Types.ObjectId(req.user._id)
      }
    },
    {
      //below inside watchhistory , id's of videos are added
      $lookup:{
        from:"videos",
        localField:"watchHistory",
        foreignField:"_id",
        as:"watchHistory",
        pipeline:[
          {
            $lookup:{
              from:"users",
              localField:"owner",
              foreignField:"_id",
              as:"owner",
              pipeline:[
                {
                $project:{
                  fullname:1,
                  username:1,
                  avatar:1
                }
              }
                
              ]
            },
          },
          {
            $addFields:{
              owner:{
                $first:"$owner"
              }
            }
          }
        ]
      }
    }

  ])

  return res.status(200)
  .json(new ApiResponse(200,user[0].watchHistory),"watch history fetched successfully")
})






export {registerUser,loginUser,logOutUser,refreshAccessToken,changeCurrentPassword,getCurrentUser,updateAccountDetails,
  updateUserAvatar,updateUserCoverImage,getUserChaneelProfile,getWatchHistory}