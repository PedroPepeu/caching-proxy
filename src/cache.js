const Redis = require("ioredis");

const redis = new Redis();

redis.on("error", (err) => {
  console.error("Redis Connection Error:", err);
});

async function getCache(key) {
  try {
    const cachedData = await redis.get(key);
    if (!cachedData) return null;
    return JSON.parse(cachedData);
  } catch (error) {
    console.error("Error getting cache:", error);
    return null;
  }
}

async function setCache(key, data, headers) {
  try {
    const payload = JSON.stringify({
      data: data,
      headers: headers,
    });

    await redis.set(key, payload, "EX", 3600);
  } catch (error) {
    console.error("Error setting cache:", error);
  }
}

async function clearCache() {
  try {
    await redis.flushall();
  } catch (error) {
    console.log("Error clearing cache:", error);
  }
}

module.exports = { getCache, setCache, clearCache, redis };
