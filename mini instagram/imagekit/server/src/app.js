const express = require("express");
require("dotenv").config();
const postRoutes = require("./routes/post.route.js");

const app = express();
app.use(express.json());
app.use('/api/post', postRoutes)

module.exports = app