import express from "express";
import routes from "./routes/router.mjs";
import cookieParser from "cookie-parser";
import session from "express-session";
import { Strategy as LocalStrategy } from "passport-local";
import passport from 'passport';
import {users} from './utils/constants.mjs';
import { Strategy as GoogleStrategy}from 'passport-google-oauth20';
import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./mongoose/schema/user.mjs";
import { comparePassword } from "./utils/helper.mjs";
dotenv.config();
console.log("Mongo Uri exists:",!! process.env.MONGO_URI);
const app=express();

app.use(express.json());
app.use(cookieParser("secret"));

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("MongoDB Atlas connected successfully");
})
.catch((err)=>{
    console.log("MongoDB connection error:",err);
});



app.use(session({
    secret:"romba secret",
    saveUninitialized:false,
    resave:false,
    cookie:{
        maxAge:6000*60,
    }
}));
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(
    {usernameField:"username",passwordField:"password"},
    async(username,password,done)=>{
        try{ const user=await User.findOne({username:username});
          if(!user){
        return done(null,false,{message:"Invalid username"});
     }
    if(comparePassword(password,user.password)){
        return done(null,false,{message:"Incorrect password"});
    }
    return done(null,user);
    }
    catch(err){
        console.log(err);
        return done(err,false);
    }
   
  
}));


passport.use(new GoogleStrategy({
    clientID: '',
    clientSecret: '',
    callbackURL: "/auth/google/cb"
  },
   async function(accessToken, refreshToken, profile, done) {
    try{
 const user=await User.findOne({googleId:profile.id});
if(user){
    return done(null,user);
}
const email=profile.emails?.[0]?.value;
const newUser=await User.create({
    username:profile.displayName,
    googleId:profile.id,
    email

})
return done(null,newUser);
    }
   catch(err){
    return done(err,null);
   }
   
  }
));

passport.serializeUser((user,done)=>{
    done(null,user.id);


})

passport.deserializeUser(async(id,done)=>{
  try{
    const user= await User.findById(id);
    done(null,user);
  }
  catch(err){
    console.log(err);
done(null,false);
  }
    
})

app.use(routes);
const PORT=3000;

app.get("/",(req,res)=>
    {

        //Cookie's
        res.cookie("codeword","biryani",{maxAge:60000 * 60, signed:true});
       console.log(req.session);
        console.log(req.session.id);
        req.sessionStore.get(req.session.id,(err,sessionData)=>{
            if(err){
                console.log(err);
            }
            else{
                console.log(sessionData);
            }
        })
res.send({msg:"Root"});
    })

app.post("/login",(req,res,next)=>
{
    passport.authenticate("local",(err,user,info)=>{
        if(err) return next(err);
        if(!user){
            return res.status(401).json({message:info?.message || "Login failed"});
        }
        req.logIn(user,(err)=>{
            if(err) return next(err);
            return res.json({message:"Login successfull",user});
        });
    })(req,res,next);
});

app.get("/auth/google",passport.authenticate("google",
{
    scope:["profile","email"]
}));
app.get("/auth/google/cb",passport.authenticate("google",{
    failureRedirect:"/"
}),
(req,res)=>{
    res.send({msg:"Google login successfull",user:req.user});
}
);

app.listen(PORT,()=>{
    console.log("app is running on port 3000");
});


//Query params
//loaclhost:3000/api/users?filter=username&value=john_doe