import Category from '../models/category.js';
import SubCategory from '../models/subCategory.js';
import Product from '../models/product.js';
export const AddCategory = async (req, res) => {
    try {
        const {name, image} = req.body;

        if (!name || !image) {
            return res.status(400).json({
                message: "Please provide name and image.",
                error: true,
                success: false
            })
        }

        const category = new Category({
            name,
            image
        })

        const save = await category.save()

        if(!save) {
            return res.status(500).json({
                message: "Not able to add category.",
                error: true,
                success: false
            })
        }

        return res.status(200).json({
            message: "Category added successfully.",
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

export const getCategory = async (req, res) => {
    try {
        const category = await Category.find().sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Category fetched successfully.",
            error: false,
            success: true,
            data: category
        })

    }
    catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
    
export const updateCategory = async (req, res) => {
    try {
        const { _id, name, image } = req.body;

        const update = await Category.updateOne({
            _id: _id
        }, {
            name,
            image
        })

        if(!update) {
            return res.status(500).json({
                message: "Not able to update category.",
                error: true,
                success: false
            })
        }

        return res.status(200).json({
            message: "Category updated successfully.",
            error: false,
            success: true,
            data: update
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const deleteCategory = async (req, res) => {
    try {

        const { _id } = req.body;

        const checkSubcategory = await SubCategory.find({
            category: {
                "$in": [ _id ]
            }
        }).countDocuments()

        const checkProduct = await Product.find({
            category: {
                "$in": [ _id ]
            }
        }).countDocuments()

        if(checkSubcategory > 0 || checkProduct > 0) {
            return res.status(400).json({
                message: "Category is already used in subcategory or product.",
                error: true,
                success: false
            })
        }

        const deleteCategory = await Category.deleteOne({
            _id: _id
        })

        if(!deleteCategory) {
            return res.status(500).json({
                message: "Not able to delete category.",
                error: true,
                success: false
            })
        }

        return res.status(200).json({
            message: "Category deleted successfully.",
            error: false,
            success: true,
            data: deleteCategory
        })
             


    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
