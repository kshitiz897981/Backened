import dotenv from 'dotenv'
dotenv.config()
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'

    // Configuration
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET// Click 'View API Keys' above to copy your API secret
    })

const uploadOnCloudinary=async(localFilePath)=>{
    try
    {
      if(!localFilePath) return null
      //else upload file on cloudinary
      const response=await cloudinary.uploader.upload(localFilePath,{
        resource_type:"auto"
      })
      //file has been uploaded successfully
      //console.log("file is uploaded on cloudinary",response.url);
      //unlink it from local server after it has been successfully uploaded
      fs.unlinkSync(localFilePath)
      return response;

    }
          //if there is a error (means code gets to the catch part) , it means that file is there present but there is some issue,so for safety reasons we will unlink it//
    catch(error)
    {
      fs.unlinkSync(localFilePath)//remove the locally saved temp file as upload opn got failed//
      throw error
    }
}    

export {uploadOnCloudinary}