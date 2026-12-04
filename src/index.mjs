// Private course content is deliberately excluded from Git.
import academyHtml from "../private/academy.html";
import { makeWorker } from "./server.mjs";
export default makeWorker({ academyHtml });
