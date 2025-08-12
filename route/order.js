import { Router } from "express";

import { cashOnDelivery, payment, webhookStripe, getOrderDetails } from "../controllers/order.js";
import auth from "../middleware/auth.js";

const orderRouter = Router()

orderRouter.post('/cash-on-delivery', auth, cashOnDelivery)
orderRouter.post('/checkout', auth, payment)
orderRouter.post('/webhook-stripe', auth, webhookStripe)
orderRouter.get('/order-list', auth, getOrderDetails)

export default orderRouter
