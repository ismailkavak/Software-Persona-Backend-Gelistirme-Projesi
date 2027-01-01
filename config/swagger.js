const fs = require("fs");
const path = require("path");
const YAML = require("yaml");

const swaggerSpec = YAML.parse(
  fs.readFileSync(path.join(__dirname, "swagger.yaml"), "utf8"),
);

module.exports = swaggerSpec;
