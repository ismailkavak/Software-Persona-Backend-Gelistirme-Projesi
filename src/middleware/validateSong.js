const { readData, writeData } = require("../utils/file");

const fields = ["title", "artist", "album", "releaseDate", "genre"];

function validate(requireAll) {
  return async (req, res, next) => {
    const body = req.body || {};
    const cleaned = {};
    const errors = [];

    for (const field of fields) {
      const value = body[field];

      if (value === undefined) {
        if (requireAll) errors.push(`${field} is required`);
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

    if (!requireAll && Object.keys(cleaned).length === 0) {
      errors.push("At least one field is required");
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    if (requireAll) {
      const songs = await readData();
      const duplicate = songs.some(
        (song) =>
          song.title === cleaned.title && song.artist === cleaned.artist,
      );
      if (duplicate) {
        return res.status(409).json({
          message: "Validation failed",
          errors: ["A song with the same title and artist already exists"],
        });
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
