import { Router } from "express";
import { Order, Product } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router=Router();
router.post("/",protect,async(req,res,next)=>{try{
 const {items,address,phone}=req.body;
 if(!items?.length||!address||!phone)return res.status(400).json({message:"Cart, delivery address and phone are required."});
 const ids=items.map(i=>i.productId);const products=await Product.find({_id:{$in:ids}});
 if(products.length!==ids.length)return res.status(400).json({message:"A product in your cart is unavailable."});
 const orderItems=items.map(i=>{const p=products.find(x=>x._id.toString()===i.productId);const q=Math.max(1,Math.min(20,Number(i.quantity)||1));return {product:p._id,name:p.name,image:p.image,price:p.price,quantity:q};});
 const total=orderItems.reduce((s,i)=>s+i.price*i.quantity,0);
 const estimatedDelivery=new Date(Date.now()+5*86400000);
 const order=await Order.create({user:req.user._id,items:orderItems,total,address,phone,estimatedDelivery});
 res.status(201).json(order);
}catch(e){next(e);}});
router.get("/mine",protect,async(req,res,next)=>{try{res.json(await Order.find({user:req.user._id}).sort({createdAt:-1}));}catch(e){next(e);}});
router.patch("/:id/cancel",protect,async(req,res,next)=>{try{
 const order=await Order.findOne({_id:req.params.id,user:req.user._id});
 if(!order)return res.status(404).json({message:"Order not found."});
 if(!["Pending","Processing"].includes(order.status))return res.status(400).json({message:"This order can no longer be cancelled. Please contact support."});
 order.status="Cancelled";order.cancellationReason=req.body.reason||"Cancelled by customer";await order.save();res.json(order);
}catch(e){next(e);}});
router.get("/",protect,adminOnly,async(req,res,next)=>{try{res.json(await Order.find().populate("user","name email").sort({createdAt:-1}));}catch(e){next(e);}});
router.patch("/:id/status",protect,adminOnly,async(req,res,next)=>{try{
 const allowed=["Pending","Processing","Shipped","Out for delivery","Delivered","Cancelled"];
 if(!allowed.includes(req.body.status))return res.status(400).json({message:"Invalid status"});
 res.json(await Order.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true}).populate("user","name email"));
}catch(e){next(e);}});
export default router;
