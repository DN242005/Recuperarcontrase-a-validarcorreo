import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, "0.0.0.0", () => {
  console.log(`Backend running on http://localhost:${env.port}`);
  console.log(`LAN access: http://${env.appHost}:${env.port}`);
});
