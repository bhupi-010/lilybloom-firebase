const functions = require("firebase-functions");
const path = require("path");
const moduleAlias = require("module-alias");

moduleAlias.addAlias("@", path.join(__dirname, "dist"));

let appPromise = null;

function getApp() {
  if (!appPromise) {
    const appPath = path.join(__dirname, "dist", "app.js");
    appPromise = require(appPath).createApp();
  }
  return appPromise;
}

exports.api = functions.https.onRequest((req, res) => {
  getApp()
    .then(({ app }) => {
      if (req.url.startsWith("/api")) {
        req.url = req.url.replace(/^\/api/, "") || "/";
      }
      app(req, res);
    })
    .catch((err) => {
      console.error("Function error:", err);
      res.status(500).send("Server error");
    });
});
