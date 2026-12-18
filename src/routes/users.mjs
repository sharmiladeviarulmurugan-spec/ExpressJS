import {Router} from "express";
import {getParamsId} from "../utils/middlewares.mjs";
import {users} from "../utils/constants.mjs";
import { getUserById } from "../utils/middlewares.mjs";

import { createUserValidationSchema } from "../utils/ValidationSchemas.mjs";
import {validationResult,matchedData,checkSchema} from "express-validator";
import { User } from "../mongoose/schema/user.mjs";
import { hashPassword } from "../utils/helper.mjs";


const router=Router();


    router.get("/api/users",(req,res)=>{
        console.log(req.signedCookies);
          if(req.signedCookies.codeword && req.signedCookies.codeword === "biryani"){

        const {query:{filter,value}}=req;
        console.log(filter,value);
       if(filter && value){
        res.send(users.filter((user)=>user[filter].toLowerCase().includes(value)));
       }
        return  res.send(users);
          }
          else{
            res.send({msg:"you don't have right cookie"});
          }
    });

    router.get("/api/users/:id",getParamsId,(req,res)=>{
        const id=req.id;
        const user=users.find((user)=>user.id===id);
        if(user){
            return res.send(user);
        }
        return res.status(404).send({msg:"user not found"});
    })


router.post("/api/users",checkSchema(createUserValidationSchema),
async(req,res)=>{

    const result=validationResult(req);
if(!result.isEmpty()){
    return res.status(400).send({error:result.array()});
}

    //console.log(result);
    //console.log(req['express-validator#contexts']);

    const body=matchedData(req);
    body.password=hashPassword(body.password);
   const newUser=new User(body);
   try{
   const savedUser= await newUser.save();
    return res.status(201).send(savedUser);
   }
   catch(err){
    console.log(err);
    return res.status(400).send({msg:"User not saved"});
   }
})


router.put("/api/users/:id",(req,res)=>{
   // console.log(req);
     const id=parseInt(req.params.id);
        if(isNaN(id)){
            return res.status(400).send({msg:"bad request,invalid id"})
        }
        const userIndex=users.findIndex((user=>(user.id===id)));
        if(userIndex ==-1){
 return res.status(404).send({msg:"user not found"});
        }
        const{body}=req;
        users[userIndex]={id: id, ...body}
        return res.status(200).send({msg:"user updated"});
       
})

// patch request-update(partial update)

router.patch("/api/users/:id",(req,res)=>{
    const id=parseInt(req.params.id);
        if(isNaN(id)){
            return res.status(400).send({msg:"bad request,invalid id"})
        }
        const userIndex=users.findIndex((user=>(user.id===id)));
        if(userIndex ==-1){
 return res.status(404).send({msg:"user not found"});
        }
        const{body}=req;
        users[userIndex]={...users[userIndex], ...body};
       return  res.sendStatus(200);
        })

        //delete request


router.delete("/api/users/:id",getUserById,(req,res)=>{
         const userIndex=req.userIndex;
         console.log(userIndex);

        users.splice(userIndex,1);
        return res.sendStatus(200);
        })




export default router;