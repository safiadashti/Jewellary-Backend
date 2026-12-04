import { Router } from "express";
import { Review, Product } from "../models.js";
import { protect } from "../middleware.js";
const router=Router();
router.post("/",protect,async(req,res,next)=>{try{
 const {productId,rating,comment}=req.body;
 if(!await Product.findById(productId))return res.status(404).json({message:"Product not found"});
 const review=await Review.create({user:req.user._id,product:productId,rating,comment});
 res.status(201).json(await review.populate("user","name"));
}catch(e){next(e);}});
export default router;
