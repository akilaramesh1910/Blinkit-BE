import { Router } from "express";
import auth from "../middleware/auth.js";
import { AddSubCategory, getSubCategory, updateSubCategory, deleteSubCategory } from "../controllers/subCategory.js";

const subCategory = Router()

subCategory.post('/create', auth, AddSubCategory)
subCategory.get('/get', getSubCategory)
subCategory.put('/update', auth, updateSubCategory)
subCategory.delete('/delete', auth, deleteSubCategory)

export default subCategory