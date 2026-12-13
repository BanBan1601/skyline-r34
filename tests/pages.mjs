import {strict as assert} from "node:assert";
import {readFileSync, readdirSync, statSync} from "node:fs";
import {resolve} from "node:path";

const root = resolve("docs");
const files = readdirSync(root, {recursive: true});
const read = file => readFileSync(resolve(root, file), "utf8");
const base = "https://banban1601.github.io/skyline-r34/";
const entries = ["index.html", "process.html"];
let checked = 0;
function check(from, ref) {
  if (/^(https?:|mailto:|data:|blob:)/.test(ref)) return;
  const url = new URL(ref, new URL(from,base));
  assert.ok(url.href.startsWith(base), from + " would escape the project at " + ref);
  const name = url.pathname.slice(new URL(base).pathname.length) || "index.html";
  assert.ok(statSync(resolve(root, name)).isFile(), name);
  if (url.hash && entries.includes(name) && !["#cabin", "#film", "#tour"].includes(url.hash)) {
    assert.ok(read(name).includes('id="' + url.hash.slice(1) + '"'), ref);
  }
  checked++;
}
for (const file of entries) {
  const html = read(file);
  for (const m of html.matchAll(/\b(?:src|href|poster|data-loop)="([^"]+)"/g)) check(file,m[1]);
}
for (const file of files.filter(f=>f.endsWith(".css"))) {
  for (const m of read(file).matchAll(/url\(([^)]+)\)/g)) check(file,m[1]);
}
for (const file of files.filter(f=>f.endsWith(".js"))) {
  assert.doesNotMatch(read(file), /["'`]\/(images|film|process|models)\//, file);
}
for (const name of ["before","after"]) {
  for (const shot of ["wide","dial","lever"]) check("process.html","./process/"+name+"-"+shot+".webp");
}
for (const [name,lanes,length] of [["orbit",8,201],["rotate",5,120]]) {
  const frames = new Set();
  for(let i=0;i<lanes;i++){
    const bytes = readFileSync(resolve(root,"models/night/"+name+i+".bin"));
    let offset = 0;
    while(offset < bytes.length) {
      const index = bytes.readUInt32LE(offset);
      const size = bytes.readUInt32LE(offset+4);
      assert.ok(size > 0 && offset + 8 + size <= bytes.length);
      assert.equal(bytes.toString("ascii",offset+16,offset+20),"WEBP");
      frames.add(index);
      offset+=8+size;
    }
  }
  for(let i=0;i<length;i++)assert.ok(frames.has(i), name+" "+i);
}
assert.ok(files.includes(".nojekyll"));
for (const file of readdirSync("public", {recursive:true})) {
  if (statSync("public/"+file).isFile()) {
    assert.ok(readFileSync("public/"+file).equals(readFileSync(resolve(root,file))), file);
  }
}
console.log(checked+" embedded URLs resolve under /skyline-r34/. All 321 fallback views and public assets verified.");
