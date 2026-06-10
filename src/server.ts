import closeWithGrace from "close-with-grace";
import { buildApp } from "./app.js";

const PORT = Number(process.env.PORT) || 3003;
const HOST = "0.0.0.0";

const app = await buildApp();

closeWithGrace({ delay: 500 }, async ({ err }) => {
  if (err) app.log.error(err);
  await app.close();
});

try {
  await app.listen({ port: PORT, host: HOST });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
