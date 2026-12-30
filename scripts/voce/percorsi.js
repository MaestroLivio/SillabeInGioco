"use strict";
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const nome = "it_IT-serena-high.onnx";
const locale = path.resolve(__dirname, "../../cache/voce");
const mac = path.join(os.homedir(), "Library/Application Support/SillabeInGioco/voce");
const root = process.env.VOICE_CACHE || ([locale, mac].find(p =>
  fs.existsSync(path.join(p,"model",nome)) && fs.existsSync(path.join(p,"venv/bin/python"))) || locale);
module.exports = {
  python: process.env.PIPER_PYTHON || path.join(root,"venv/bin/python"),
  model: process.env.PIPER_MODEL || path.join(root,"model",nome)
};
