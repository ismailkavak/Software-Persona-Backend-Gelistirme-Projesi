const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { readData, writeData } = require("../utils/file");
const {
  validateCreate,
  validateUpdate,
} = require("../middleware/validateSong");

const sortFields = ["title", "artist", "album", "genre", "releaseDate"];

router.get("/", async (req, res) => {
  const { sort, order = "asc" } = req.query;

  if (sort && !sortFields.includes(sort)) {
    return res
      .status(400)
      .json({ message: `sort must be one of: ${sortFields.join(", ")}` });
  }

  if (!["asc", "desc"].includes(order)) {
    return res.status(400).json({ message: "order must be asc or desc" });
  }

  let songs = await readData();

  if (Object.keys(req.query).length !== 0) {
    const filters = ["title", "artist", "album", "genre"];
    for (const field of filters) {
      const value = req.query[field];
      if (value) {
        songs = songs.filter((song) =>
          String(song[field])
            .toLowerCase()
            .includes(String(value).toLowerCase().trim()),
        );
      }
    }
  }

  if (sort) {
    const direction = order === "desc" ? -1 : 1;
    songs.sort((a, b) => direction * a[sort].localeCompare(b[sort]));
  }

  res.status(200).json(songs);
});

router.post("/", validateCreate, async (req, res) => {
  const bodyData = req.body;
  const newSong = { id: crypto.randomUUID(), ...bodyData };
  let songs = await readData();

  await writeData([...songs, newSong]);
  res.status(201).json(newSong);
});

router.put("/:id", validateUpdate, async (req, res) => {
  const { id } = req.params;
  let songs = await readData();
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
  let songs = await readData();
  const songsIndex = songs.findIndex((song) => song.id === id);

  if (songsIndex === -1) {
    return res.status(404).json({ message: "Song not found" });
  }

  const [deletedSong] = songs.splice(songsIndex, 1);

  await writeData(songs);
  res.status(200).json(deletedSong);
});

module.exports = router;
