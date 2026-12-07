const express = require("express");
const router = express.Router();
const upload = require("../config/multer.config"); // Import directly without destructuring
const { createPost, getAllPost } = require("../controllers/post.controller"); // Adjust path if needed

router.post("/create", upload.single("image"), createPost);

router.get("/get", getAllPost);

module.exports = router;