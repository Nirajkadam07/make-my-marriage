import { createApp } from "./app.js";
import { env } from "./config/env.js";

createApp().listen(env.PORT, (error) => {
  // Express 5 reports a failed start here (e.g. the port is in use) instead of throwing
  if (error) throw error;
  console.log(`API running at http://localhost:${env.PORT}/api/v1`);
});
