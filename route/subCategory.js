import { Router } from "express";
import auth from "../middleware/auth.js";
import { AddSubCategory, getSubCategory, updateSubCategory, deleteSubCategory } from "../controllers/subCategory.js";

const subCategory = Router()

subCategory.post('/create-subcategory', auth, AddSubCategory)
subCategory.get('/get-subcategory', getSubCategory)
subCategory.put('/update-subcategory', auth, updateSubCategory)
subCategory.delete('/delete-subcategory', auth, deleteSubCategory)

export default subCategory