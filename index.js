//"type": "module" - so import directly

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./config/connectDB.js";
import userRouter from "./route/user.js";
import categoryRouter from "./route/category.js";
import uploadRouter from "./route/upload.js";
import subCategoryRouter from "./route/subCategory.js"
import productRouter from "./route/product.js"
import cartRouter from "./route/cart.js"
import addressRouter from "./route/address.js"
import orderRouter from "./route/order.js"

dotenv.config();

const app = express();

app.use(cors({
    credentials: true,
    origin: process.env.FRONTEND_URL,
}))

app.use(express.json());
app.use(cookieParser());
app.use(morgan());
app.use(helmet({
    crossOriginResourcePolicy: false,
}))

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    // res.json({
    //     message: "Welcome to the backend server"
    // })
    res.send("Welcome to the backend server");
});

app.use("/api/user", userRouter)
app.use("/api/category", categoryRouter)    
app.use("/api/file", uploadRouter)
app.use("/api/subCategory", subCategoryRouter)
app.use("/api/product", productRouter)
app.use("/api/cart", cartRouter)
app.use("/api/address", addressRouter)
app.use("/api/order", orderRouter)

connectDB().then (() => {
    app.listen(PORT, () => {
        console.log(`server is running ${PORT}`)
    })
})