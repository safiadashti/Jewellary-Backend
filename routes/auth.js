import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models.js";
import { protect } from "../middleware.js";
const router = Router();
const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safe = user => ({ id: user._id, name: user.name, email: user.email, role: user.role });
router.post("/signup", async (req,res,next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: "Enter name, valid email and password (at least 6 characters)." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "This email is already registered." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user._id), user: safe(user) });
  } catch(e) { next(e); }
});
router.post("/login", async (req,res,next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() });
    if (!user || !await bcrypt.compare(req.body.password || "", user.password)) return res.status(401).json({ message: "Email or password is incorrect." });
    res.json({ token: tokenFor(user._id), user: safe(user) });
  } catch(e) { next(e); }
});
router.get("/me", protect, (req,res) => res.json({ user: safe(req.user) }));
export default router;
