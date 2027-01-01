const express = require("express");
const app = express();
const songsRouter = require("./routes/songs");
const logger = require("./middleware/logger");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("../config/swagger");

app.use(express.json());
app.use(logger);
app.use("/songs", songsRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Music API is running!",
  });
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = app;
