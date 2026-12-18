const logger = (req, res, next) => {
  const start = Date.now();

  // Yanıt gönderilince logla
  res.on("finish", () => {
    const duration = Date.now() - start;

    let color = "\x1b[32m";
    if (res.statusCode >= 500) color = "\x1b[31m";
    else if (res.statusCode >= 400) color = "\x1b[33m";
    const reset = "\x1b[0m";

    console.log(
      `${color}[${res.statusCode}]${reset}`,
      `${req.method.padEnd(7)} ${req.originalUrl.padEnd(30)}`,
      `${duration}ms`,
    );
  });

  next();
};

module.exports = logger;
