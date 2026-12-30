import http from "node:http";
import { PORT } from "./src/config.js";
import { routeRequest } from "./src/router.js";

const server = http.createServer((req, res) => routeRequest(req, res));

server.listen(PORT, "0.0.0.0", () => {
  console.log(`RscGuard x402 listening on http://0.0.0.0:${PORT}`);
});
