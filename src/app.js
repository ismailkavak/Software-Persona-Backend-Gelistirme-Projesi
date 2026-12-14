const express = require("express");
const app = express();
const songsRouter = require("./routes/songs");

app.use(express.json());

app.use("/songs", songsRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Music API is running!",
  });
});

module.exports = app;
