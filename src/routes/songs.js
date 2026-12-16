const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { readData, writeData } = require("../utils/file");
const {
  validateCreate,
  validateUpdate,
} = require("../middleware/validateSong");

router.get("/", async (req, res) => {
  const songs = await readData();

  res.status(200).json(songs);
});

router.post("/", validateCreate, async (req, res) => {
  const bodyData = req.body;
  const newSong = { id: crypto.randomUUID(), ...bodyData };
  const songs = await readData();

  await writeData([...songs, newSong]);
  res.status(201).json(newSong);
});

router.put("/:id", validateUpdate, async (req, res) => {
  const { id } = req.params;
  const songs = await readData();
  const songsIndex = songs.findIndex((song) => song.id === id);

  if (songsIndex === -1) {
    return res.status(404).json({ message: "Song not found" });
  }

  songs[songsIndex] = { ...songs[songsIndex], ...req.body };
  await writeData(songs);
  res.status(200).json(songs[songsIndex]);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const songs = await readData();
  const songsIndex = songs.findIndex((song) => song.id === id);

  if (songsIndex === -1) {
    return res.status(404).json({ message: "Song not found" });
  }

  const [deletedSong] = songs.splice(songsIndex, 1);

  await writeData(songs);
  res.status(200).json(deletedSong);
});

module.exports = router;
