const { readData } = require("./file");

const sortFields = ["title", "artist", "album", "genre", "releaseDate"];
const filters = ["title", "artist", "album", "genre"];

function validateSort(sort, order) {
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
}

function validatePagination(page, limit, totalSongs) {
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

  const totalPages = Math.ceil(totalSongs / limitNumber);
  if (totalSongs > 0 && pageNumber > totalPages) {
    const error = new Error(`Page must be between 1 and ${totalPages}.`);
    error.statusCode = 400;
    throw error;
  }

  return { pageNumber, limitNumber };
}

async function checkDuplicate(title, artist, excludeId = null) {
  const songs = await readData();

  const duplicate = songs.some(
    (song) =>
      song.id !== excludeId && song.title === title && song.artist === artist,
  );

  if (duplicate) {
    const error = new Error(
      "A song with the same title and artist already exists.",
    );
    error.statusCode = 409;
    throw error;
  }
}

function sortSongs(songs, sort, order) {
  if (!sort) return songs;
  const direction = order === "desc" ? -1 : 1;
  return songs.sort((a, b) => direction * a[sort].localeCompare(b[sort]));
}

function filterSongs(songs, query) {
  let result = songs;

  for (const field of filters) {
    const value = query[field];
    if (value) {
      result = result.filter((song) =>
        String(song[field])
          .toLowerCase()
          .includes(String(value).toLowerCase().trim()),
      );
    }
  }
  return result;
}

function paginateSongs(songs, page, limit) {
  const start = (page - 1) * limit;
  return {
    page,
    limit,
    total: songs.length,
    totalPages: Math.ceil(songs.length / limit),
    data: songs.slice(start, start + limit),
  };
}

function findSongIndex(songs, id) {
  const songIndex = songs.findIndex((song) => song.id === id);

  if (songIndex === -1) {
    const error = new Error("Song not found.");
    error.statusCode = 404;
    throw error;
  }
  return songIndex;
}

module.exports = {
  validateSort,
  validatePagination,
  checkDuplicate,
  sortSongs,
  filterSongs,
  paginateSongs,
  findSongIndex,
};
