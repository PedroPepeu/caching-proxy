const express = require("express");
const axios = require("axios");
const { getCache, setCache } = require("./cache");

const app = express();

app.use(express.json());

const startServer = (port, origin) => {
  app.use(async (req, res) => {
    const targetUrl = `${origin}${req.originalUrl}`;
    const cacheKey = `${req.method}:${req.originalUrl}`;

    console.log(`[Proxy] Request: ${req.method} ${req.originalUrl}`);

    try {
      const cachedResponse = await getCache(cacheKey);

      if (cachedResponse) {
        console.log(`   -> Cache HIT`);

        res.setHeader("X-Cache", "HIT");
        res.set(cachedResponse.headers);

        return res.send(cachedResponse.data);
      }

      console.log(`   -> Cache MISS (Forwarding to ${origin})`);

      const headers = { ...req.headers };
      delete headers.host;

      const response = await axios({
        method: req.method,
        url: targetUrl,
        headers: headers,
        data: req.body,
      });

      res.setHeader("X-Cache", "MISS");

      Object.keys(response.headers).forEach((key) => {
        if (key !== "content-length") {
          res.setHeader(key, response.headers[key]);
        }
      });

      await setCache(cacheKey, response.data, response.headers);

      res.status(response.status).send(response.data);
    } catch (error) {
      if (error.response) {
        res.setHeader("X-Cache", "MISS");
        res.status(error.response.status).send(error.response.data);
      } else {
        console.error("Proxy Error:", error.message);
        res.status(500).send("Internal Proxy Error");
      }
    }
  });

  app.listen(port, () => {
    console.log(`\n Caching Proxy running on port ${port}`);
    console.log(`Forwarding to: ${origin}`);
    console.log(`Use Ctrl+C to stop.\n`);
  });
};

module.exports = { startServer };
