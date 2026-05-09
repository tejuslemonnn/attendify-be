import { app } from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`Attendify API running on http://localhost:${env.port}`);
});
