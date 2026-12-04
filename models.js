import mongoose from "mongoose";
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["customer", "admin"], default: "customer" },
  wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }]
}, { timestamps: true });

const productSchema = new Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ["Earrings","Necklaces","Bracelets","Rings","Hair Accessories"], required: true },
  price: { type: Number, required: true, min: 0 },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  stock: { type: Number, default: 20 },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ product: { type: Schema.Types.ObjectId, ref: "Product" }, name: String, image: String, price: Number, quantity: Number }],
  total: Number,
  address: { type: String, required: true },
  phone: { type: String, required: true },
  paymentMethod: { type: String, default: "Cash on Delivery" },
  status: { type: String, enum: ["Pending","Processing","Shipped","Out for delivery","Delivered","Cancelled"], default: "Pending" },
  estimatedDelivery: Date,
  cancellationReason: String
}, { timestamps: true });

const reviewSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, required: true, maxlength: 700 }
}, { timestamps: true });

const contactSchema = new Schema({
  name: String, email: String, subject: String, message: String,
  status: { type: String, default: "New" }
}, { timestamps: true });

export const User = mongoose.models.User || model("User", userSchema);
export const Product = mongoose.models.Product || model("Product", productSchema);
export const Order = mongoose.models.Order || model("Order", orderSchema);
export const Review = mongoose.models.Review || model("Review", reviewSchema);
export const Contact = mongoose.models.Contact || model("Contact", contactSchema);
