const express = require("express");
const router = express.Router();

const { readData, writeData } = require("../utils/file");

router.get("/", async (req, res) => {
  const songs = await readData();
  res.status(200).json(songs);
});

router.post("/", async (req, res) => {
  const newSong = req.body;
  const songs = await readData();
  await writeData([...songs, newSong]);
  res.status(201).json(newSong);
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const updatedSong = req.body;
  const songs = await readData();

  const songsIndex = songs.findIndex((song) => song.id === id);

  if (songsIndex === -1) {
    return res.status(404).json({ message: "Song not found" });
  }

  songs[songsIndex] = { ...songs[songsIndex], ...updatedSong };
  await writeData(songs);
  res.status(200).json(songs[songsIndex]);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const songs = await readData();
  const songsIndex = songs.findIndex((song) => String(song.id) === id);

  if (songsIndex === -1) {
    return res.status(404).json({ message: "Song not found" });
  }

  const [deletedSong] = songs.splice(songsIndex, 1);
  await writeData(songs);
  res.status(200).json(deletedSong);
});

module.exports = router;
