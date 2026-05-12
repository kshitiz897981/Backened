const asyncHandler=(requestHandler)=>{
 return (req,res,next)=>{
    Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))
 }
}

export {asyncHandler}


//const asyncHandler=(fn)=>async()=>{} , we are just returning a function to another function//
//we just have to give express a function , not execute it ourselves,here this function just returns a function to express//

/*
const asyncHandler=(fn)=>async(req,res,next)=>{
  try{
    await fn(req,res,next)
  }
  catch(error){
    res.status(error.code||500).json({
        success:false,
        message:error.message
    })
  }
}
  */