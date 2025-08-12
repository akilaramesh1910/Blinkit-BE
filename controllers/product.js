import Product from "../models/product.js"

export const createProduct = async (req, res) => {
    try {
        const {name, image, category, subCategory, unit, stock, price, discount, description, more_details} = req.body;

        if(!name || !image || !category || !subCategory || !unit || !stock || !price || !discount || !description || !more_details) {
            return res.status(400).json({
                message: "Please provide name, image, category, subCategory, unit, stock, price, discount, description, more_details.",
                error: true,
                success: false
            })
        }

        const product = new Product({
            name,
            image,
            category,
            subCategory,
            unit,
            stock,
            price,
            discount,
            description,
            more_details
        })

        const save = await product.save()

        return res.status(200).json({
            message: "Product created successfully.",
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

export const getProduct = async (req, res) => {
    try {
        let {page, limit, search} = req.body;

        if(!page) {
            page = 1
        }

        if(!limit) {
            limit = 10
        }

        const skip = (page - 1) * limit

        const query = search ? {
            $text: {
                $search: search
            }
        } : {}
        
        const [data, totalCount] = await Promise.all([
            Product.find(query).sort({createdAt: -1}).skip(skip).limit(limit).populate('category subCategory'),
            Product.countDocuments(query)
        ])

        return res.json({
            message: "Product fetched successfully.",
            error: false,
            success: true,
            data: data,
            totalCount: totalCount,
            totalNoPage: Math.ceil(totalCount / limit)
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getProductByCategory = async (req, res) => {
    try {
        const { id } = req.body;

        if(!id) {
            return res.status(400).json({
                message: "Please provide category id.",
                error: true,
                success: false
            })
        }

        const data = await Product.find({
            category: {
                $in: id
            }
        }).limit(15)

        return res.json({
            message: "Product fetched successfully.",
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

export const getProductByCategoryAndSubCategory = async (req, res) => {
    try {
        const { categoryId, subCategoryId, page, limit } = req.body

        if(!categoryId || !subCategoryId) {
            return res.status(400).json({
                message: "Please provide category id and subcategory id.",
                error: true,
                success: false
            })
        }

        if(!page) {
            page = 1
        }

        if(!limit) {
            limit = 10
        }

        const query = {
            category: {
                $in: categoryId
            },
            subCategory: {
                $in: subCategoryId
            }
        }

        const skip = (page - 1) * limit

        const [data, totalCount] = await Promise.all([
            Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Product.countDocuments(query)
        ])

        return res.json({
            message: "Product fetched successfully.",
            error: false,
            success: true,
            data: data,
            totalCount: totalCount,
            limit: limit,
            page: page
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getProductDetails = async (req, res) => {
    try {
        const { productId } = req.body

        if(!productId) {
            return res.status(400).json({
                message: "Please provide product id.",
                error: true,
                success: false
            })
        }

        const data = await Product.findOne({
            _id: productId
        })

        return res.json({
            message: "Product fetched successfully.",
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

export const updateProductDetails = async (req, res) => {
    try {
        const { _id } = req.body

        if(!_id) {
            return res.status(400).json({
                message: "Please provide product id.",
                error: true,
                success: false
            })
        }

        const data = await Product.updateOne({
            _id: _id
        }, {...req.body})

        return res.json({
            message: "Product updated successfully.",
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

export const deleteProduct = async (req, res) => {
    try {
        const { _id } = req.body

        if(!_id) {
            return res.status(400).json({
                message: "Please provide product id.",
                error: true,
                success: false
            })
        }

        const data = await Product.deleteOne({
            _id: _id
        })

        return res.json({
            message: "Product deleted successfully.",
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

export const searchProduct = async (req, res) => {
    try {
        let { search, page, limit } = req.body

        if(!page) {
            page = 1
        }

        if(!limit) {
            limit = 10
        }

        const query = search ? {
            $text: {
                $search: search
            }
        } : {}

        const skip = (page - 1) * limit

        const [data, totalCount] = await Promise.all([
            Product.find(query).sort({createdAt: -1}).skip(skip).limit(limit).populate('category subCategory'),
            Product.countDocuments(query)
        ])

        return res.json({
            message: "Product fetched successfully.",
            error: false,
            success: true,
            data: data,
            totalCount: totalCount,
            page: page,
            limit: limit,
            totalPages: Math.ceil(totalCount / limit)
        })

    } catch(error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}