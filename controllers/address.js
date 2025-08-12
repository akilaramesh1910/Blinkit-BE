import Address from "../models/address.js";
import User from "../models/user.js"

export const addAddress = async(req, res) => {
    try {
        const userId = req.userId
        const { address_line, city, state, pincode, country, mobile } = req.body

        if(!address_line || !city || !state || !pincode || !country || !mobile) {
            return res.status(400).json({
                message: "Please provide the address details",
                error: true,
                success: false
            })
        }

        const createAddress = new Address({
            address_line,
            city,
            state,
            pincode,
            country,
            mobile,
            userId: userId
        })

        const save = await createAddress.save()

        const addUserAddressId = await User.findByIdAndUpdate(
            userId,
            {
                $push: {
                    address_details: save
                }
            }
        )

        return res.json({
            message: "Address added successfully",
            error: false,
            success: true,
            data: save
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        }) 
    }
}

export const getAddress = async(req, res) => {
    try {
        const userId = req.userId

        const data = await Address.find({
            userId: userId
        }).sort({
            createdAt: -1
        })

        return res.json({
            message: "Address fetched successfully",
            error: false,
            success: true,
            data: data
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const updateAddress = async(req, res) => {
    try {
        const userId = req.userId
        const { _id, address_line, city, state, pincode, country, mobile } = req.body

        if(!_id || !address_line || !city || !state || !pincode || !country || !mobile) {
            return res.status(400).json({
                message: "Please provide the address details",
                error: true,
                success: false
            })
        }

        const updateAddress = await Address.updateOne({
            _id: _id,
            userId: userId
        }, {
            address_line,
            city,
            state,
            pincode,
            country,
            mobile
        })

        return res.json({
            message: "Address Updated Successfully",
            error: false,
            success: true,
            data: updateAddress
        })
        
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const deleteAddress = async(req, res) => {
    try {
        const userId = req.userId
        const { _id } = req.body

        if(!_id) {
            return res.status(400).json({
                message: "Please provide the address id",
                error: true,
                success: false
            })
        }

        const disableAddress = await Address.updateOne({
            _id: _id,
            userId
        }, {
            status: false
        })

        return res.json({
            message: "Address removed successfully",
            error: false,
            success: true,
            data: disableAddress
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}