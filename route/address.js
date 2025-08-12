import { Router } from "express";

import { addAddress, getAddress, updateAddress, deleteAddress } from "../controllers/address.js";
import auth from "../middleware/auth.js";

const addressRouter = Router()

addressRouter.post('/create', auth, addAddress)
addressRouter.get('/get', auth, getAddress)
addressRouter.put('/update', auth, updateAddress)
addressRouter.put('/delete', auth, deleteAddress)

export default addressRouter