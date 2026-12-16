const fs = require("fs/promises");
const path = require("path");

const getFilePath = (fileName) => {
  return path.join(__dirname, "../../data", fileName);
};

async function readData() {
  try {
    const data = await fs.readFile(getFilePath("songs.json"), "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading data:", error);
    return [];
  }
}

async function writeData(data) {
  await fs.writeFile(getFilePath("songs.json"), JSON.stringify(data, null, 2));
}

module.exports = { readData, writeData };

{
  if (require.main === module) {
    async function test() {
      console.log("Existing songs: ", await readData());
      const newList = [
        ...(await readData()),
        {
          id: Date.now(),
          title: "İsmail Kavak",
          artist: "İsmail",
          album: "Minecraft",
          releaseDate: "1975-10-31",
          genre: "Pop",
        },
      ];
      await writeData(newList);
      console.log("New song added the list.");
    }
    test();
  }
}
