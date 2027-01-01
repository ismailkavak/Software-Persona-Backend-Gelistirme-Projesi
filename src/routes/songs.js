const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { readData, writeData } = require("../utils/file");
const {
  validateCreate,
  validateUpdate,
} = require("../middleware/validateSong");
const {
  validateSort,
  validatePagination,
  sortSongs,
  filterSongs,
  paginateSongs,
  findSongIndex,
} = require("../utils/songHelpers");

router.get("/", async (req, res) => {
  const { sort, order = "asc", page = 1, limit = 5 } = req.query;
  validateSort(sort, order);
  const songs = await readData();
  const filteredSongs = filterSongs(songs, req.query);
  const { pageNumber, limitNumber } = validatePagination(
    page,
    limit,
    filteredSongs.length,
  );
  const result = sortSongs(filteredSongs, sort, order);

  res.status(200).json(paginateSongs(result, pageNumber, limitNumber));
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  let songs = await readData();
  const songIndex = findSongIndex(songs, id);
  res.status(200).json(songs[songIndex]);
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
  const songIndex = findSongIndex(songs, id);

  songs[songIndex] = { ...songs[songIndex], ...req.body };
  await writeData(songs);
  res.status(200).json(songs[songIndex]);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  let songs = await readData();
  const songIndex = findSongIndex(songs, id);
  const [deletedSong] = songs.splice(songIndex, 1);

  await writeData(songs);
  res.status(200).json(deletedSong);
});

module.exports = router;
