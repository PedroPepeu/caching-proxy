#!/usr/bin/env node

const { Command } = require("commander");
const { startServer } = require("../src/server");
const { clearCache } = require("../src/cache");

const program = new Command();

program
  .name("caching-proxy")
  .description("A CLI tool to start a caching proxy server")
  .version("1.0.0");

program
  .option("-p, --port <number>", "Port number")
  .option("-o, --origin <url>", "Origin URL")
  .action((options) => {
    if (options.port && options.origin) {
      startServer(options.port, options.origin);
    }
  });

program
  .command("clear-cache")
  .description("Clear the redis cache")
  .action(async () => {
    await clearCache();
    console.log("Cache cleared!");
    process.exit(0);
  });

program.parse(process.argv);
