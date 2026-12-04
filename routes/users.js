import { Router } from "express";
import { User, Product, Order } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router=Router();
router.get("/wishlist",protect,async(req,res,next)=>{try{const u=await User.findById(req.user._id).populate("wishlist");res.json(u.wishlist);}catch(e){next(e);}});
router.post("/wishlist/:productId",protect,async(req,res,next)=>{try{
 const p=await Product.findById(req.params.productId);if(!p)return res.status(404).json({message:"Product not found"});
 const u=await User.findById(req.user._id);const id=p._id.toString();
 u.wishlist=u.wishlist.some(x=>x.toString()===id)?u.wishlist.filter(x=>x.toString()!==id):[...u.wishlist,p._id];
 await u.save();await u.populate("wishlist");res.json(u.wishlist);
}catch(e){next(e);}});
router.get("/admin/summary",protect,adminOnly,async(req,res,next)=>{try{
 const [users,orders,products,revenue]=await Promise.all([User.countDocuments({role:"customer"}),Order.countDocuments(),Product.countDocuments(),Order.aggregate([{$match:{status:{$ne:"Cancelled"}}},{$group:{_id:null,total:{$sum:"$total"}}}])]);
 res.json({users,orders,products,revenue:revenue[0]?.total||0});
}catch(e){next(e);}});
router.get("/admin/customers",protect,adminOnly,async(req,res,next)=>{try{res.json(await User.find({role:"customer"}).select("name email createdAt").sort({createdAt:-1}));}catch(e){next(e);}});
export default router;
