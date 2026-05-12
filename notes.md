Notes inside copy also about models.

The npm init command is used to initialize a new Node.js project in the current directory. It is an interactive command-line utility that creates a package.json file, which is essential for managing project metadata, scripts, and dependencies. 

npm init --yes (or npm init -y): This command instantly generates a package.json file with all default values, skipping the interactive prompts. This is a time-saver for simple projects or experiments.

In node you run a file with node file-name(ex.  node index.js).

In scripts inside package .json , you can create your own script as start(any name you want) and write node index.js(main file name) inside it and now you can run "npm run start" at the terminal.
"scripts": {
    "start": "node index.js"
  },

process.env: In Node.js, all environment variables are accessible through the global process.env object.

https://api.github.com/users/kshitiz897981 //github api

If you acquire express using the statement import express from 'express' and you get any error , just type "type":"module" in package.json

You can properly read the json data at the json formatter website(just paste the data there).

You can make .gitignore for Node.js file using git ignore generator .

In package.json, dependencies are essential libraries required for an application to run in production (e.g., React, Express), while devDependencies are tools needed only during local development, testing, or building (nodemon).

//Important points//
1.Talking to the database can sometimes cause problems, so always wrap in try-catch.
2.Database is located in another continenet , so response may take time , so always use async-await 

An Immediately Invoked Function Expression (IIFE) in JavaScript is a function defined and executed immediately, often used to create a private scope, prevent global namespace pollution, and run initialization code. It is wrapped in parentheses to turn it into an expression and invoked with (). 
 syntax:-  ;(async()=>{}) ()

 To connect databases, there are two approaches:
 1.write all the code inside index.js and then when index.js file loads, the function gets executed.
 2.write all the code in separate file and then just import that inside index.js file.

 Since we are using "type":"module", we cant use require but dotenv can only be imported through require , so for this
 import dotenv from "dotenv"
 dotenv.config({
    path:'./env'
})
OR
include inside package.json file
"scripts": {
    "dev": "nodemon -r dotenv/config --experimental-json-modules /index.js"
  },

In mongoDB connection while importing always import the file with its extension
For ex import {DB_NAME} from  **'constants.js' we usually not write.js but here we have to

Always restart the server when the error is about mongoDB(database).

Middlewares are always used with app.use().

The express.urlencoded() middleware in Express.js is used to parse URL-encoded form data, making it accessible as a JavaScript object in req.body. It's essential for handling form submissions in application/x-www-form-urlencoded format.
extended: true : Allows parsing of nested objects and arrays using the qs library.
It does NOT parse:
JSON bodies → need express.json()
File uploads → need multer
Raw data → need express.raw()

app.use(express.static("public"))
It tells Express to serve static files from the public folder directly, without writing any route.
Why we use express.static() ✅
Serve CSS, JS, images, fonts
Faster (no controller logic)
Cleaner code (no routes for assets)

//info about asyncHandler//
1️⃣ How Express executes routes:
:Express does NOT call your function immediately.
:It expects a function reference with this shape:
(req, res, next) => { ... }


Example:
app.get("/test", handler);

👉 Express itself will later call:

handler(req, res, next);

So we must give Express a function, not execute it ourselves.

 Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))

 1️⃣ requestHandler(req, res, next)
This is your actual route handler
Usually an async function
async functions return a Promise

2️⃣ Promise.resolve(...)
If value is already a Promise → unchanged
If value is normal (sync function) → converted to a resolved Promise
👉 This makes your handler safe for both sync & async functions.

3️⃣ .catch((err) => next(err))
Catches any error / rejected promise
Passes it to Express error middleware
Prevents server crash

Express does not catch async errors automatically.
So we manually forward errors using next(err).

stack (stack trace) is a record of:
Which functions were called, and in what order, before an error happened.
It answers:
Where did the error happen?
Who called it?
From which file and line?

MongoDb whenever saves a user(any entity) in database it generates a id and saves it in BSON format.

Plugins are reusable pieces of code that extend or add extra functionality to an existing system without changing its core code.

Mongoose pre hooks are middleware functions that run before certain operations (like save, find, or update) are executed on a schema. They allow developers to inject custom logic into the data flow, such as data validation, hashing passwords, or modifying queries, before the main operation proceeds. 

Middleware ke pass hamesha (next) ka access hota hai, mtlb ki control ko aage pass kardo kyuki middleware beech ka operation hota hai.

JSON Web Token (JWT) is an open standard (RFC 7519) that defines a compact and self-contained way for securely transmitting information between parties as a JSON object. This information can be verified and trusted because it is digitally signed.It is like an access token ki agar aapke pass token hai to info milegi verna nahi.

The strategy here for uploading file is that first we upload them temporarily on our local server on our server through multer and then with the help of cloudinary we will upload video on the main server from our local storage.So here multer is used as middleware.

In the file system,files are not deleted from the system, instead they are linked or unlinked.(they remain in the system but you will think that it is deleted)

//important part in loginUser controller//
What you already have
You already fetched the user here:
const existedUser = await User.findOne({ ... });

Then later you generate tokens and save the refresh token:
user.refreshToken = refreshToken;
await user.save();

So logically you might ask:
“Why fetch the user AGAIN as loggedInUser?”
Reason 1️⃣: existedUser is stale
When you do this:
await generateAccessAndRefreshTokens(existedUser._id);

Inside that function, a different mongoose document is fetched and saved.
👉 Your original existedUser object does NOT automatically update with:
refreshToken
any changes done inside that function
So existedUser is now out of sync with DB.

Working of access and refresh token:-access token jaldi expire ho jaata hai aur refresh token long lived hota hai,toh jab access token expire
ho jaata ahi toh dobara email,password enter karane ke badle , hum usse ek endpoint hit karate hai jisse uska accesstoken refresh ho jaata hai 
aur refresh kaise hota hai-user refresh token bhejta hai req ke saath, hum us token ko db se match karate hai,agar match ho gaya toh naya access token de dete hai aur saath hi main naya refresh token bhi (via cookies).

jwt.verify:-Retrieve the token (usually from the Authorization header).
Use the verify method with the token and the secret/public key.
If valid, the decoded payload is returned. If invalid (expired, wrong signature), an error is thrown. 

//how url fetches a channel data on its own
1️⃣ URL contains an identifier, not data
Example:
https://www.youtube.com/@TechWithTim

@TechWithTim is not data
It is a unique key (called a handle)
Just like:
/users/64fa91c2

The ID does not contain name or email — it’s only a lookup key.
2️⃣ Backend extracts the identifier from URL
On the server, the routing layer extracts the value:
const handle = req.params.handle;

So:
handle = "techwithtim"
3️⃣ Backend maps the identifier to database records
The backend already stores a mapping like this:

channelId	 handle	      displayName	     subscribers
UC123	     techwithtim	Tech With Tim	   1.2M

Database query:

SELECT * FROM channels WHERE handle = "techwithtim";

Now the backend has all channel data.
4️⃣ Backend fetches related data using internal IDs
Internally, YouTube never works on the handle after this step.
It uses:
channelId = UC123


To fetch:
videos
playlists
analytics
subscriptions
This separation is critical for performance and stability.

$match is used to filter documents early in the aggregation pipeline.
It works like a WHERE clause in SQL and improves performance when placed at the beginning.