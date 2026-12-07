require("dotenv").config();
const express = require("express");
const connectDb = require("./config/db.js");
const NotesModel = require("./models/note.model.js");
const createNotesController = require("./controllers/notes.controller.js");
const notesRoute = require("./routes/notes.route.js"); 

const app = express();

app.use(express.json());

connectDb();

app.get("/", (req, res) => {
  res.send("done");
});

app.use("/notes", notesRoute);


module.exports = app;