import { Router } from "express";
import { Contact } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router=Router();
router.post("/",async(req,res,next)=>{try{
 const {name,email,subject,message}=req.body;
 if(!name||!email||!message)return res.status(400).json({message:"Please complete name, email and message."});
 await Contact.create({name,email,subject,message});res.status(201).json({message:"Thank you. Our team will be in touch soon."});
}catch(e){next(e);}});
router.get("/",protect,adminOnly,async(req,res,next)=>{try{res.json(await Contact.find().sort({createdAt:-1}));}catch(e){next(e);}});
export default router;
