const { promises: fs } = require("fs");
const path = require("path");
const { execFile } = require("child_process");

module.exports = async function (context, req) {
  try {
    const mmd =
      (req.body && req.body.mmd) ||
      (req.query && req.query.mmd) ||
      "graph TD; A-->B;";

    const format = (
      (req.query && req.query.format) ||
      (req.body && req.body.format) ||
      "svg"
    ).toLowerCase();

    if (!["svg", "png", "pdf"].includes(format)) {
      throw new Error("format must be svg|png|pdf");
    }

    const theme =
      (req.query && req.query.theme) ||
      (req.body && req.body.theme) ||
      "default";

    const bg =
      (req.query && req.query.bg) ||
      (req.body && req.body.bg) ||
      "transparent";

    const tmpDir = "/tmp";
    await fs.mkdir(tmpDir, { recursive: true });
    const inFile = path.join(tmpDir, `in_${Date.now()}.mmd`);
    const outFile = path.join(tmpDir, `out_${Date.now()}.${format}`);

    await fs.writeFile(inFile, mmd, "utf8");

    const mmdcPath = path.join(process.cwd(), "node_modules", ".bin", "mmdc");
    const pptrCfg = path.join(process.cwd(), "puppeteer-config.json");

    await new Promise((resolve, reject) => {
      execFile(
        mmdcPath,
        [
          "-i", inFile,
          "-o", outFile,
          "-t", theme,
          "-b", bg,
          "-p", pptrCfg,   // <-- configura --no-sandbox y executablePath
          "--quiet"
        ],
        { env: { ...process.env } },
        (err) => (err ? reject(err) : resolve())
      );
    });

    const buf = await fs.readFile(outFile);
    const ctype =
      format === "png" ? "image/png" :
      format === "pdf" ? "application/pdf" :
      "image/svg+xml";

    context.res = {
      status: 200,
      headers: {
        "Content-Type": ctype,
        "Cache-Control": "no-store"
      },
      body: buf
    };
  } catch (err) {
    context.log.error(err);
    context.res = { status: 400, body: err.message || "Render error" };
  }
};
