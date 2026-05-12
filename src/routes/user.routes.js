import { Router } from "express";
import { changeCurrentPassword, getCurrentUser, getUserChaneelProfile, getWatchHistory, loginUser, logOutUser, refreshAccessToken, registerUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import {verifyJWT} from '../middlewares/auth.middleware.js'

const router=Router()

//here when routing to /register url before execution func registerUser,we are using middleware before it to upload files//
//so here we are uploading files temporarily on multer before user creation and if user is successfully registered, we will finally upload on cloudinary
router.route("/register").post(
    //fields is used bez multiple fields are uploaded
    upload.fields([
        {
            name:"avatar",
            maxCount:1
        },{
            name:"coverImage",
            maxCount:1
        }
    ]),
    registerUser)

router.route("/login").post(loginUser)  

//secured routes-means user needs to be logged in
router.route("/logout").post(verifyJWT,logOutUser)
router.route("/refreshToken").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT,changeCurrentPassword)
router.route("/current-user").post(verifyJWT,getCurrentUser)

/*The PATCH method in an API is an HTTP verb used to apply partial modifications to an existing resource. Unlike the PUT method, which requires
 the entire resource representation to be sent and replaces it entirely, PATCH only requires sending the specific fields that need to be 
 updated, leaving the rest of the resource unchanged.*/ 
router.route("/update-account").patch(verifyJWT,updateAccountDetails)

router.route("/avatar").patch(verifyJWT,upload.single("avatar"),updateUserAvatar)
router.route("/cover-image").patch(verifyJWT,upload.single("coverImage"),updateUserCoverImage)

//when using paarms use below syntax(means using :)
router.route("/c/:username").get(verifyJWT,getUserChaneelProfile)
router.route("/history").get(verifyJWT,getWatchHistory)


export default router