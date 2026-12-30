const { readData } = require("../utils/file");

const fields = ["title", "artist", "album", "releaseDate", "genre"];

function validate(requireAllFields) {
  return async (req, res, next) => {
    const body = req.body || {};
    const cleaned = {};
    const errors = [];

    for (const field of fields) {
      const value = body[field];

      if (value === undefined) {
        if (requireAllFields) errors.push(`${field} is required`);
        continue;
      }

      if (typeof value !== "string" || value.trim() === "") {
        errors.push(`${field} must be a non-empty string`);
        continue;
      }

      cleaned[field] = value.trim();
    }

    if (cleaned.releaseDate && isNaN(Date.parse(cleaned.releaseDate))) {
      errors.push("releaseDate must be a valid date");
    }

    if (!requireAllFields && Object.keys(cleaned).length === 0) {
      errors.push("At least one field is required");
    }

    if (errors.length > 0) {
      const error = new Error("Validation failed");
      error.statusCode = 400;
      error.errors = errors;
      throw error;
    }

    if (requireAllFields) {
      let songs = await readData();
      const duplicate = songs.some(
        (song) =>
          song.title === cleaned.title && song.artist === cleaned.artist,
      );
      if (duplicate) {
        const error = new Error(
          "A song with the same title and artist already exists.",
        );
        error.statusCode = 409;

        throw error;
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
