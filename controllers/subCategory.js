import subCategory from "../models/subCategory.js"

export const AddSubCategory = async (req, res) => {
  try {
    const {name, image, category} = req.body;

    if(!name && !image && !category[0]) {
        return res.status(400).json({
            message: "Please provide name, image and category.",
            error: true,
            success: false
        })
    }

    const payload = {
        name,
        image,
        category
    }

    const createSubCategory = new subCategory(payload)

    const save = await createSubCategory.save()

    return res.status(200).json({
        message: "SubCategory added successfully.",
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

export const getSubCategory = async (req, res) => {
  try {
    const data = await subCategory.find().sort({ createdAt: -1 }).populate('category');

    return res.json({
      message: "SubCategory fetched successfully.",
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

export const updateSubCategory = async (req, res) => {
  try {
    const { _id, name, image, category } = req.body;

    const checkSubCategory = await subCategory.findById({_id})

    if(!checkSubCategory) {
      return res.status(400).json({
        message: "SubCategory not found.",
        error: true,
        success: false
      })
    }

    const update = await subCategory.updateOne({
      _id: _id
    }, {
      name,
      image,
      category
    })

    if(!update) {
      return res.status(500).json({
        message: "Not able to update subcategory.",
        error: true,
        success: false
      })
    }

    return res.json({
      message: "SubCategory updated successfully.",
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

export const deleteSubCategory = async (req, res) => {
  try {
    const {_id} = req.body;

    const checkSubCategory = await subCategory.findById({_id})

    if(!checkSubCategory) {
      return res.status(400).json({
        message: "SubCategory not found.",
        error: true,
        success: false
      })
    }

    const deleteSubCategory = await subCategory.deleteOne({_id})

    if(!deleteSubCategory) {
      return res.status(500).json({
        message: "Not able to delete subcategory.",
        error: true,
        success: false
      })
    }

    return res.json({
      message: "SubCategory deleted successfully.",
      error: false,
      success: true,
      data: deleteSubCategory
    })

  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}
    