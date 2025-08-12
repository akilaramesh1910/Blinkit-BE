import User from "../models/user.js"
import Order from "../models/order.js"
import CartProduct from "../models/cartProduct.js"
import Stripe from "../config/stripe.js"

export const cashOnDelivery = async(req, res) => {
    try {
        const userId = req.userId
        const { list_items, totalAmt, addressId, subTotalAmt } = req.body

        if(!list_items || !totalAmt || !addressId || !subTotalAmt) {
            return res.status(400).json({
                message: "Please provide the list_items, totalAmt, addressId, subTotalAmt",
                error: true,
                success: false
            })
        }

        const payload = list_items.map(el => {
            return({
                userId: userId,
                orderId: `ORD-${new mongoose.Types.ObjectId()}`,
                productId: el.productId._id,
                product_details: {
                    name: el.productId.name,
                    image: el.productId.image
                },
                paymentId: "",
                payment_status: "CASH ON DELIVERY",
                delivery_address: addressId,
                subTotalAmt: subTotalAmt,
                totalAmt: totalAmt
            })
        })

        const generatedOrder = await new Order.insertMany(payload)

        const removeCartItems = await CartProduct.deleteMany({
            userId: userId
        }, {
            shopping_cart: []
        })

        return res.json({
            message: "Order placed successfully",
            error: false,
            success: true,
            data: generatedOrder
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const priceWithDiscount = (price, dis = 1) => {
    const discountPrice = Math.ceil((Number(price) * Number(dis))/ 100)
    const finalPrice = Number(price) - discountPrice
    return finalPrice
}

export const payment = async(req, res) => {
    try {
        const userId = req.userId
        const { list_items, totalAmt, addressId, subTotalAmt } = req.body

        if(!list_items || !totalAmt || !addressId || !subTotalAmt) {
            return res.status(400).json({
                message: "Please provide the list_items, totalAmt, addressId, subTotalAmt",
                error: true,
                success: false
            })
        }

        const user = await User.findById(userId)

        const line_items = list_items.map(el => {
            return{
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: el.productId.name,
                        images: el.productId.image,
                        metadata: {
                            productId: el.productId._id
                        }
                    },
                    unit_amount: priceWithDiscount(el.productId.price, el.productId.discount) * 100
                },
                adjustable_quantity: {
                    enabled: true,
                    mimimum: 1
                },
                quantity: el.quantity
            }
        })

        const params = {
            submit_type: "pay",
            mode: 'payment',
            payment_method_types: ['card'],
            customer_email : user.email,
            metadata: {
                userId: userId,
                addressId: addressId,
            },
            line_items: line_items,
            success_url: `${process.env.FRONTEND_URL}/success`,
            cancel_url: `${process.env.FRONTEND_URL}/cancel`
        }

        const session = await Stripe.checkout.session.create(params)

        return res.status(200).json(session)

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

const getOrderProductItems = async(lineItems, userId, addressId, paymentId, payment_status) => {
    const productList = []

    if(lineItems?.data?.length) {
        for(const item of lineItems.data) {
            const product = await Product.findById(item.product_data.metadata.productId)

            const payload = {
                userId: userId,
                orderId: `ORD-${new mongoose.Types.ObjectId()}`,
                productId: product.metadata.productId,
                product_details: {
                    name: product.name,
                    image: product.image
                },
                paymentId: product.payment_intent,
                payment_status: product.payment_status,
                delivery_address: product.metadata.addressId,
                subTotalAmt: Number(item.amount_total / 100),
                totalAmt: Number(item.amount_total / 100)
            }

            productList.push(payload)
        }
    }

    return productList
}

export const webhookStripe = async(req, res) => {
    try {
        const event = req.body
        const endPointSecret = process.env.STRIPE_ENDPOINT_WEBHOOK_SECRET_KEY

        switch(event.type) {
            case 'checkout.session.completed':
                const session = event.data.object
                const lineItems = await Stripe.checkout.sessions.listLineItems(session.id)
                const userId = session.metadata.userId
                const orderProduct = await getOrderProductItems({
                    lineItems: lineItems, 
                    userId: userId, 
                    addressId: session.metadata.addressId,
                    paymentId: session.payment_intent,
                    payment_status: session.payment_status,
                })

                const order = await Order.insertMany(orderProduct)

                if(Boolean(order[0])) {
                    const removeCartItems = await User.findByIdAndUpdate(userId, {
                        shopping_cart: []
                    })
                    const removeCartProductDB = await CartProduct.deleteMany(userId)
                }

                break; 
            default:
                console.log(`Unhandled event type ${event.type}`)
        }

        return res.json({received: true})

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getOrderDetails = async (req, res) => {
    try {
        const userId = req.userId

        const order = await Order.find({ userId: userId }).sort({ createdAt: -1 }).populate('delivery_address')

        return res.json({
            message: "Order details fetched successfully.",
            success: true,
            error: false,
            data: order
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
} 
