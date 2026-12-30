const fs = require("fs/promises");
const path = require("path");

const getFilePath = (fileName) => {
  return path.join(__dirname, "../../data", fileName);
};

async function readData() {
  const data = await fs.readFile(getFilePath("songs.json"), "utf-8");
  return JSON.parse(data);
}

async function writeData(data) {
  await fs.writeFile(getFilePath("songs.json"), JSON.stringify(data, null, 2));
}

module.exports = { readData, writeData };
