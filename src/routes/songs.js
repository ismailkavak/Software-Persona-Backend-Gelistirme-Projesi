const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { readData, writeData } = require("../utils/file");
const {
  validateCreate,
  validateUpdate,
} = require("../middleware/validateSong");

function validatePagination(page, limit) {
  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    const error = new Error("Page must be a positive integer.");
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
    const error = new Error("Limit must be an integer between 1 and 100.");
    error.statusCode = 400;
    throw error;
  }

  return { pageNumber, limitNumber };
}

function findSongIndex(songs, id) {
  const songIndex = songs.findIndex((song) => song.id === id);

  if (songIndex === -1) {
    const error = new Error("Song not found");
    error.statusCode = 404;
    throw error;
  }

  return songIndex;
}

const sortFields = ["title", "artist", "album", "genre", "releaseDate"];
// refactor
router.get("/", async (req, res) => {
  const { sort, order = "asc", page = 1, limit = 5 } = req.query;

  if (sort && !sortFields.includes(sort)) {
    const error = new Error(`Sort must be one of: ${sortFields.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  if (!["asc", "desc"].includes(order)) {
    const error = new Error("Order must be asc or desc.");
    error.statusCode = 400;
    throw error;
  }

  const { pageNumber, limitNumber } = validatePagination(page, limit);
  let songs = await readData();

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

  if (sort) {
    const direction = order === "desc" ? -1 : 1;
    songs.sort((a, b) => direction * a[sort].localeCompare(b[sort]));
  }

  const total = songs.length;
  const start = (pageNumber - 1) * limitNumber;
  const data = songs.slice(start, start + limitNumber);

  res.status(200).json({
    page: pageNumber,
    limit: limitNumber,
    total,
    totalPages: Math.ceil(total / limitNumber),
    data,
  });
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
