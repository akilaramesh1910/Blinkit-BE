import { Router } from "express";

import { createProduct, getProduct, getProductByCategory, getProductByCategoryAndSubCategory, getProductDetails, updateProductDetails, deleteProduct, searchProduct } from "../controllers/product.js";
import auth from "../middleware/auth.js";
import admin from "../middleware/Admin.js";

const productRouter = Router();

productRouter.post('/create-product', auth, admin, createProduct)
productRouter.post('/get-product', auth, getProduct)
productRouter.post('/get-product-by-category', getProductByCategory)
productRouter.post('/get-product-by-category-and-subcategory', getProductByCategoryAndSubCategory)
productRouter.post('/get-product-details', getProductDetails)
productRouter.put('/update-product-details', auth, admin, updateProductDetails)
productRouter.delete('/delete-product', auth, admin, deleteProduct)
productRouter.post('/search-product', searchProduct)

export default productRouter;