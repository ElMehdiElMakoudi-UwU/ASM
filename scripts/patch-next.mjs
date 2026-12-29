/**
 * Runs after every install (package.json "postinstall").
 *
 * In Next 15 the image optimizer reads its source file through a mock response
 * tied to the visitor's socket. If that visitor disconnects at that moment, the
 * read never ends, and that image size then hangs for everyone until the server
 * restarts. Next 16.5 detaches the socket; 15.5.31, the last 15.x, does not.
 * shortcut: patches one line of node_modules, drop it when moving to Next 16.5+.
 */
import fs from "node:fs";

const file = new URL("../node_modules/next/dist/server/image-optimizer.js", import.meta.url);
const before = "await handleRequest(mocked.req, mocked.res,";
const after = `mocked.res.socket = null; ${before}`;

const code = fs.readFileSync(file, "utf8");
if (!code.includes(after)) {
  if (code.split(before).length !== 2) {
    throw new Error("patch-next: Next has changed, check whether this patch is still needed");
  }
  fs.writeFileSync(file, code.replace(before, after));
}
