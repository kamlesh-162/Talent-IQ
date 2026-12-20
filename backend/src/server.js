import express from "express";
import path from "path"
import cors from "cors"
import {serve} from "inngest/express"
import connectDB from "./lib/db.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import {ENV} from "./lib/env.js";
import {inngest,functions} from "./lib/inngest.js";


const app=express()

const __dirname=path.resolve()

// middlewar
app.use(express.json())
app.use(cors({origin:ENV.CLIENT_URL,credentials:true})); // credential true mining allow cokkis
app.use("/api/inngest",serve({client:inngest,functions}));

app.get("/health", (req,res)=>{
  res.status(200).json({msg:"api is up"});
});
app.get("/books", (req,res)=>{
  res.status(200).json({msg:"this is the books endpoint"});
});



//make our app ready for deployment
if(ENV.NODE_ENV==="production"){
  app.use(express.static(path.join(__dirname,"../frontend/dist")))

  app.get("/{*any}",(req,res)=>{
    res.sendFile(path.join(__dirname,"../frontend","dist","index.html"));
  })
}




const startServer=async()=>{
  try{
    await connectDB();
  app.listen(ENV.PORT,()=> console.log("Server is running on port:",ENV.PORT));
  }catch(error){
    console.error(" Error starting the server",error)
  }
};

startServer();