import pino from "pino";
import config from "./env.js";

const logger = pino(
  config.isDev
    ? {
        level: config.log.level,
        transport: {
          target: "pino-pretty",
          options: { colorize: true, translateTime: "HH:MM:ss.l", ignore: "pid,hostname" },
        },
      }
    : { level: config.log.level }
);

export default logger;
