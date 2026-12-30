const express = require("express");
const app = express();
const songsRouter = require("./routes/songs");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const notFoundHandler = require("./middleware/errorHandler");

app.use(express.json());
app.use(logger);
app.use("/songs", songsRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Music API is running!",
  });
});
// Error Handler içine yaz
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = app;
