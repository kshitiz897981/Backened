


import http from 'http'
import os, { arch, platform } from 'os'
import { ApiError } from './src/utils/ApiError';
import { ApiResponse } from './src/utils/ApiResponse';
 let body="";//always make this before nserver creation bez if it is inside server, data will be lost after each request is completed//
 let data=[]
const server=http.createServer((req,res)=>{
    const url=req.url;
    
    if(url=="/"&&req.method=="GET"){
        res.end("Home Page");
    }
      else if(url=="/about"&&req.method=="GET"){
        res.end("About Page");
    }
      else if(url=="/contact"&&req.method=="GET"){
        res.end("Contact Page");
    }
     else if(url=="/sendData"&&req.method=="POST"){
       
        req.on("data",(chunk)=>{
          body=body+chunk;
        });
        req.on("end",()=>{
          console.log(body,"data received");
          data.push(body)
          res.end(body+"data received");
        })
    }
     else if(url=="/viewData"&&req.method=="GET"){
      res.setHeader("Content-Type","application/json")
      res.end(JSON.stringify(data)) //converts js object or value data into a JSON string bez res.end receives a string//
    }
     else if(url=="/system"&&req.method=="GET"){
       const sysData={
        platform:os.platform(),
        arch:os.arch(),
        cpu:os.cpus().length,
        totalRam:(os.totalmem()/1024**3).toFixed(2)+"GB", //converting bytes to GB//
        freeMem:(os.freemem()/1024**3).toFixed(2)+"GB"
       }
       res.setHeader("Content-Type","application/json")
      res.end(JSON.stringify(sysData))
    }

      else{
        res.statusCode=404;
        res.end("Page not found");
    }
    
    });
     server.listen(4000,()=>{
        console.log("server is running on port 4000")
})



