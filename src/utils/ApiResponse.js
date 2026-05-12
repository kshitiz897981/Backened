
//here we dont have used "super" bez we are not overriding any parent const., so we can directly use"this"//
class ApiResponse{
    constructor(statusCode,data,message="Success"){
        this.statusCode=statusCode
        this.data=data
        this.message=message
        this.success=statusCode<400

    }
}

export {ApiResponse}