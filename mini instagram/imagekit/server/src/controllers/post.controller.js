const postModel = require("../models/post.model.js");
const { sendFiles } = require("../services/storage.service.js");

const createPost = async (req, res) => {
    try {
        const { caption } = req.body;
        const file = req.file;

        if (!caption || !file) {
            return res.status(400).json({
                success: false,
                message: "Fields are required"
            });
        }

        const uploadImage = await sendFiles(file.buffer, file.originalname);

        const post = await postModel.create({
            caption,
            image: uploadImage.url
        });

        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            post
        });

    } catch (error) {
        console.error("Internal server error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

const getAllPost = async (req, res) => {
   const posts = postModel.find();
   return res.status(200).json({
    success: true,
    message: "post fetched successfully"
   });    
};
 
module.exports = { createPost, getAllPost };