// The Vercel Function: vercel.json sends every /api request here.
// It is plain JavaScript because it runs the server that `npm run build` has already compiled.
import { createApp } from "../server/dist/app.js";

export default createApp();
