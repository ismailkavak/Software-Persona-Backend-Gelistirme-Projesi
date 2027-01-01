const { readData } = require("../utils/file");
const { checkDuplicate } = require("../utils/songHelpers");

const fields = ["title", "artist", "album", "releaseDate", "genre"];

function validate(requireAllFields) {
  return async (req, res, next) => {
    const body = req.body || {};
    const cleaned = {};
    const errors = [];

    for (const field of fields) {
      const value = body[field];

      if (value === undefined) {
        if (requireAllFields) errors.push(`${field} is required.`);
        continue;
      }

      if (typeof value !== "string" || value.trim() === "") {
        errors.push(`${field} must be a non-empty string.`);
        continue;
      }

      cleaned[field] = value.trim();
    }

    if (cleaned.releaseDate && isNaN(Date.parse(cleaned.releaseDate))) {
      errors.push("ReleaseDate must be a valid date.");
    }

    if (!requireAllFields && Object.keys(cleaned).length === 0) {
      errors.push("At least one field is required.");
    }

    if (errors.length > 0) {
      const error = new Error("Validation failed.");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    const songs = await readData();

    if (requireAllFields) {
      await checkDuplicate(cleaned.title, cleaned.artist);
    } else {
      const currentSong = songs.find((song) => song.id === req.params.id);

      if (currentSong) {
        const title = cleaned.title ?? currentSong.title;
        const artist = cleaned.artist ?? currentSong.artist;

        await checkDuplicate(title, artist, req.params.id);
      }
    }

    req.body = cleaned;
    next();
  };
}

module.exports = {
  validateCreate: validate(true),
  validateUpdate: validate(false),
};
