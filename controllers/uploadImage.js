import uploadImageCloudinary from "../utils/uploadImageCloudinary.js";

export const uploadImage = async (req, res) => {
    try {
        const file = req.file
        const upload = await uploadImageCloudinary(file);

        return res.status(200).json({
            message: "Image uploaded successfully.",
            success: true,
            error: false,
            data: upload
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

