//always call "super" before using "this"//
//here data is assigned null bez APIs follow a fixed shape response means data will be there evev if req failed,so since the req failed we have to assign it null//
//here we are overriding the constructor in parent class Error(present in node.js), that is why we have used "super" first and then "this"//
/*super(message) → run parent constructor logic
this.statusCode = ... → add child-specific logic*/

// "super" gives birth to "this" //

class ApiError extends Error{
    constructor(
        statusCode,
        message="Something went wrong",
        errors=[],
        stack=""
    ){
      super(message)
      this.statusCode=statusCode
      this.data=null
      this.message=message
      this.success=false
      this.errors=errors

      if(stack){
        this.stack=stack
      }
      else{
        Error.captureStackTrace(this,this.constructor)
      }
    }
}

export {ApiError}