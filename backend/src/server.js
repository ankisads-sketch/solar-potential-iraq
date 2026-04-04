import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

if (process.env.NODE_ENV !== "test") {
  app.listen(env.port, () => {
    console.log(`Solar Potential backend listening on http://localhost:${env.port}`);
  });
}

export default app;

