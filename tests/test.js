import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import vm from "node:vm";
import { files } from "../scripts/assets.js";
const data = await files();
for (const path of data) assert.ok((await stat(path)).size > 0, path);
for (const path of data.filter((x) => x.endsWith(".js")))
  new vm.Script(await readFile(path, "utf8"), { filename: path });
const sources = [
  "data/countries",
  "data/number-data",
  "data/facts",
  "data/word-deck",
  "src/flags",
  "src/words",
  "src/numbers",
];
const code = await Promise.all(
  sources.map((name) => readFile(name + ".js", "utf8")),
);
const context = vm.createContext({ assert, data, console });
for (const text of code) vm.runInContext(text, context);
vm.runInContext(
  `
assert.equal(countries.length,195);
const seen=new Set();
countRun={round:0,deck:[]};
let total=0;
for(const country of countries){
 assert.ok(data.includes('assets/pennants/'+country.id+'.svg'));
 const questions=countQuestions(country);
 assert.ok(questions.length,country.id);
 for(const q of questions){
  total++;assert.ok(q.value>0);
  assert.equal(countTolerance(q),q.margin?Math.floor(q.value*q.margin/100):1);
  assert.equal(warmthLevel(q.value,q),4);
 }
 drawNumber();seen.add(countRun.country.id);
}
assert.equal(seen.size,195);
assert.equal(parseCount('200m','High point'),200);
assert.equal(parseCount('200m','Head count'),200000000);
assert.equal(parseCount('1.5 km','High point'),1500);
assert.equal(parseCount('2M km²','Map scale'),2000000);
assert.ok(Number.isNaN(parseCount('12oops','Head count')));
for(const lang of wordLanguages)for(const [line,meaning,id] of lang.phrases){
 assert.ok(line&&meaning&&data.includes('assets/speech/t-'+id+'.mp3'));
}
for(const f of buildFlagDeck())assert.ok(f.name&&f.bands.length);
console.log(total+' numerical questions, '+seen.size+' countries, '+wordLanguages.length+' languages and '+data.length+' assets checked.');
`,
  context,
);
