import fs from 'fs'
const data=fs.readFileSync("data.txt","utf-8");
console.log("Data =", data);
fs.writeFileSync("data.txt","my new file data")
const data1=fs.readFileSync("data.txt","utf-8");
console.log("Data =", data1);