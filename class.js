import http from 'http'
const users=[
    {
    id:1,
    name:"ABC",
    email:"abc@gamil.com"
    }
    ,
    {
    id:2,
    name:"ABC1",
    email:"abc1@gamil.com"
    },
    {
    id:3,
    name:"ABC2",
    email:"abc2@gamil.com"
    }
             ]
 
const server=http.createServer((req,res)=>{
    const url=req.url;
    
    if(url=="/"&&req.method=="GET"){
        res.end("Home Page");
    }
      else if(url=="/users"&&req.method=="GET"){
        res.end(JSON.stringify(users));
    }
      else if(url.startsWith("/users/")&&req.method=="GET"){
        const id=url.split("/")[2];
        const user=users.find(u=>u.id==id); //dont use filter here bez if user is not there ,it will still return an empty array(bez filter reurns an array)
        console.log("Data found",user);
        if(!user){
            res.statusCode=400;
            return res.end("user not found")
        }
        res.end(JSON.stringify(user));
    }

     else if(url.startsWith("/createUser")&&req.method=="POST"){
        let body=""
        req.on("data",(chunks)=>{
         body+=chunks;
        })
        req.on("end",()=>{
            const data=JSON.parse(body);
            const newUser={
                id:Date.now(),
                name:data.name,
                email:data.email
            }
            if(data.name==null&&data.email==null){
                res.statusCode=400;
                return res.end("user name or email is required")//return is important
            }
            users.push(newUser);
            res.statusCode=201;
        res.end("Created user");
        })
        
    }

     else if(url.startsWith("/users/")&&req.method=="PUT"){
        const id=url.split("/")[2];
        let body="";
         req.on("data",(chunks)=>{
         body+=chunks;
        })
        req.end("end",()=>{
         const userIndex=users.findIndex(u=>u.id==id);
        if(userIndex==-1){
            res.statusCode=400;
            console.log(`user id ${id} not found`)
            return res.end(`user id ${id} not found` )
        }
       
        const updatedData=JSON.parse(body)
        users[userIndex]={...users[userIndex],...updatedData}
        res.end(`user id ${id} updated `)
        })
       
    }
     else if(url.startsWith("/users/")&&req.method=="DELETE"){
        const id=url.split("/")[2];
        const userIndex=users.findIndex(u=>u.id==id);
        if(userIndex==-1){
          res.statusCode=400;
          return res.end("User not found");
        }
        users.splice(userIndex,1)
        console.log(id,"User Deleted successfully")
        res.end(id,"User Deleted successfully");
    }
    
      else{
        res.statusCode=404;
        res.end("Page not found");
    }
    
    });
     server.listen(4000,()=>{
        console.log("server is running on port 4000")
})



