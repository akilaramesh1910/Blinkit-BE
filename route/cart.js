import { Router } from "express";

import { addToCart, getCartItem, updateCartItemQty, deleteCartItem } from "../controllers/cart.js";
import auth from "../middleware/auth.js";

const cartRouter = Router()

cartRouter.post('/create', auth, addToCart)
cartRouter.get('/get', auth, getCartItem)
cartRouter.put('/update-qty', auth, updateCartItemQty)
cartRouter.put('/delete-cart-item', auth, deleteCartItem)

export default cartRouter