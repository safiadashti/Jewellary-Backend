import { Router } from "express";
import { Product, Review } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router = Router();
const starter = [
 ["Pearl Bloom Hoops","Earrings",1850,"Soft pearl-inspired statement hoops.","https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900",true],
 ["Celeste Layered Chain","Necklaces",2450,"A delicate layered fashion necklace for everyday elegance.","https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900",true],
 ["Golden Hour Cuff","Bracelets",1650,"Sculptural gold-tone alloy cuff with a polished finish.","https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=900",true],
 ["Moonlight Crystal Ring","Rings",1250,"A luminous crystal-look adjustable fashion ring.","https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=900",false],
 ["Amara Drop Earrings","Earrings",2100,"Elegant long-drop earrings with a refined silhouette.","https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=900",false],
 ["Sculpted Charm Bracelet","Bracelets",1950,"A modern charm bracelet with a luxe finish.","https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=900",false],
 ["Pearl Muse Necklace","Necklaces",2750,"Pearl-inspired necklace designed for special moments.","https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=900",true],
 ["Luna Hair Pin Set","Hair Accessories",950,"Minimal hair pins to finish your look.","https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=900",false]
];
router.get("/", async (req,res,next) => {
 try {
  if (await Product.countDocuments() === 0) await Product.insertMany(starter.map(([name,category,price,description,image,featured])=>({name,category,price,description,image,featured})));
  const { category, search } = req.query;
  const filter = {};
  if (category && category !== "All") filter.category = category;
  if (search) filter.name = { $regex: search, $options: "i" };
  res.json(await Product.find(filter).sort({ featured:-1, createdAt:-1 }));
 } catch(e){next(e);}
});
router.get("/:id", async (req,res,next)=>{try{
 const product=await Product.findById(req.params.id); if(!product)return res.status(404).json({message:"Product not found"});
 const reviews=await Review.find({product:product._id}).populate("user","name").sort({createdAt:-1});
 res.json({product,reviews});
}catch(e){next(e);}});
router.post("/", protect, adminOnly, async(req,res,next)=>{try{res.status(201).json(await Product.create(req.body));}catch(e){next(e);}});
router.put("/:id", protect, adminOnly, async(req,res,next)=>{try{res.json(await Product.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}));}catch(e){next(e);}});
router.delete("/:id", protect, adminOnly, async(req,res,next)=>{try{await Product.findByIdAndDelete(req.params.id);res.json({message:"Product deleted"});}catch(e){next(e);}});
export default router;
