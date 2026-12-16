const logger = (req, res, next) => {
  const start = Date.now();

  // Yanıt gönderilince logla
  res.on("finish", () => {
    const duration = Date.now() - start;

    let color = "\x1b[32m"; // yeşil: 2xx, 3xx
    if (res.statusCode >= 500)
      color = "\x1b[31m"; // kırmızı: 5xx
    else if (res.statusCode >= 400) color = "\x1b[33m"; // sarı: 4xx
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
