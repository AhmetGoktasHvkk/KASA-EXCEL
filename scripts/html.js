// web/kasa.html + exceljs -> src/kasaHtml.ts (uygulamanın içine gömülür, internet gerekmez)
const fs = require("fs");
const path = require("path");
const kok = path.join(__dirname, "..");
let html = fs.readFileSync(path.join(kok, "web/kasa.html"), "utf8");
const excel = fs.readFileSync(require.resolve("exceljs/dist/exceljs.min.js"), "utf8").replace(/<\/script/gi, "<\\/script");
html = html.replace("<script>/*EXCELJS*/</script>", () => "<script>" + excel + "</script>");
fs.mkdirSync(path.join(kok, "src"), { recursive: true });
fs.writeFileSync(path.join(kok, "src/kasaHtml.ts"), "// scripts/html.js ile üretilir, elle düzenleme.\nexport default " + JSON.stringify(html) + ";\n");
console.log("src/kasaHtml.ts yazıldı (" + Math.round(html.length / 1024) + " KB)");
