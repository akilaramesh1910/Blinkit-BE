import CartProduct from "../models/cartProduct.js";
import User from "../models/user.js"

export const addToCart = async(req, res) => {
    try {
        const userId = req.userId
        const { productId } = req.body

        if(!productId) {
            return res.status(400).json({
                message: "Please provide the productId",
                error: true,
                success: false
            })
        }

        const checkCartItem = await CartProduct.findOne({
            userId: userId,
            productId: productId
        })

        if(checkCartItem) {
            return res.status(400).json({
                message: "Item already available in the cart",
                error: true,
                success: false
            })
        }

        const cartItem = new CartProduct({
            quantity: 1,
            userId: userId,
            productId: productId
        })

        const save = await cartItem.save()

        const updateCartUser = await User.updateOne({ _id: userId }, {
            $push: {
                shopping_cart: productId
            }
        })

        return res.json({
            data: save,
            success: true,
            error: false,
            message: "Items added successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getCartItem = async (req, res) => {
    try {
        const userId = req.userId;

        const cartData = await CartProduct.find({
            userId: userId
        }).populate('productId')

        return res.json({
            data: cartData,
            error: false,
            success: true
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const updateCartItemQty = async (req, res) => {
    try {
        const userId = req.userId
        const { _id, qty } = req.body 

        if(!_id || !qty) {
            return res.status(400).json({
                message: "Please provide the id and quantity",
                error: true,
                success: false
            })
        }

        const updateItem = await CartProduct.updateOne({
            _id: _id,
            userId: userId
        }, {
            quantity: qty
        })

        return res.json({
            message: "Item updated successfully",
            error: false,
            success: true,
            data: updateItem
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const deleteCartItem = async (req, res) => {
    try {
        const userId = req.userId
        const { _id } = req.body 

        if(!_id) {
            return res.status(400).json({
                message: "Please provide the id",
                error: true,
                success: false
            })
        }

        const deleteItem = await CartProduct.deleteOne({
            _id: _id,
            userId: userId
        })

        return res.json({
            message: "Item deleted successfully",
            error: false,
            success: true,
            data: deleteItem
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}