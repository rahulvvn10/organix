const crypto = require("crypto");

const verifyAIService = (req, res, next) => {
  const providedKey = req.headers["x-organix-service-key"];
  const expectedKey = process.env.ORGANIX_SERVICE_KEY;

  if (!providedKey || !expectedKey) {
    return res.status(401).json({
      message: "Unauthorized service request"
    });
  }

  const provided = Buffer.from(providedKey);
  const expected = Buffer.from(expectedKey);

  if (
    provided.length !== expected.length ||
    !crypto.timingSafeEqual(provided, expected)
  ) {
    return res.status(401).json({
      message: "Invalid service credentials"
    });
  }

  next();
};

module.exports = verifyAIService;