// 배포용 묶음: 코드 압축(minify) + 앱 주소 고정 + 엄격한 보안 정책. 결과는 dist/
// 사용: node tools/hometax-extension/build.mjs [--dev]  (--dev는 localhost:3100 시험용)
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
const D = new URL("./", import.meta.url).pathname, OUT = D + "dist/";
const dev = process.argv.includes("--dev");
const APP = dev ? "http://localhost:3100" : "https://income-tax-simulation-service.vercel.app";
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
const map = readFileSync(D + "../../lib/collectorMap.mjs", "utf8");
const opts = { bundle: false, minify: true, legalComments: "none", define: { APP_ORIGIN: JSON.stringify(APP) }, target: "chrome110", write: true };
await build({ ...opts, stdin: { contents: map.replace(/^export /m, "") + "\n" + readFileSync(D + "popup.js", "utf8"), loader: "js" }, outfile: OUT + "popup.js" });
await build({ ...opts, entryPoints: [D + "background.js"], outfile: OUT + "background.js" });
await build({ ...opts, entryPoints: [D + "bridge.js"], outfile: OUT + "bridge.js" });
copyFileSync(D + "popup.html", OUT + "popup.html"); copyFileSync(D + "icon.png", OUT + "icon.png");
const m = JSON.parse(readFileSync(D + "manifest.json", "utf8"));
Object.assign(m, {
  version: "0.3.0",
  background: { service_worker: "background.js" },
  content_scripts: [{ matches: [APP + "/*"], js: ["bridge.js"], run_at: "document_idle" }],
  host_permissions: ["https://*.hometax.go.kr/*"],
  permissions: ["storage", "activeTab", "scripting"],
  content_security_policy: { extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" },
});
delete m.web_accessible_resources; // 웹사이트가 확장 파일을 불러갈 수 없게
writeFileSync(OUT + "manifest.json", JSON.stringify(m, null, 2));
console.log("built", dev ? "(dev)" : "", OUT);
