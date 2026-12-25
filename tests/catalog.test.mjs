import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
test("shared catalog manifest and all parts are complete",()=>{
 const base=path.join(root,"public","catalog");
 const manifest=JSON.parse(fs.readFileSync(path.join(base,"manifest.json"),"utf8"));
 assert.ok(manifest.total>0);
 assert.ok(Array.isArray(manifest.parts)&&manifest.parts.length>0);
 let total=0;const ids=new Set();
 for(const name of manifest.parts){
   assert.match(name,/^part-\d+\.json$/);
   const songs=JSON.parse(fs.readFileSync(path.join(base,name),"utf8"));
   assert.ok(Array.isArray(songs));
   total+=songs.length;
   for(const s of songs){assert.ok(s.id&&s.title&&Array.isArray(s.lines));assert.ok(!ids.has(s.id),s.id);ids.add(s.id);}
 }
 assert.equal(total,manifest.total);
});

test("Varios 2 Word import retains all 83 songs and valid chord anchors",()=>{
 const base=path.join(root,"public","catalog");
 const manifest=JSON.parse(fs.readFileSync(path.join(base,"manifest.json"),"utf8"));
 const imported=manifest.parts.flatMap(name=>JSON.parse(fs.readFileSync(path.join(base,name),"utf8"))).filter(s=>s.source==="25B. VARIOS 2.1.docx");
 assert.equal(imported.length,83);
 assert.deepEqual(imported.map(s=>s.number).sort((a,b)=>a-b),Array.from({length:83},(_,i)=>1341+i));
 for(const song of imported){
   assert.equal(song.section,"Varios 2");
   assert.ok(song.tags.includes("Varios 2"));
   assert.ok(song.lines.some(l=>l.text.trim()));
   assert.ok(song.lines.some(l=>l.chords.length));
   for(const line of song.lines){
     assert.equal(typeof line.text,"string");
     assert.ok(Array.isArray(line.chords));
     for(const chord of line.chords){
       assert.ok(Number.isInteger(chord.index)&&chord.index>=0&&chord.index<=Array.from(line.text).length,song.id);
       assert.ok(typeof chord.symbol==="string"&&chord.symbol.trim(),song.id);
     }
   }
 }
});

test("Christmas photo import contains both songs with valid chord anchors",()=>{
 const base=path.join(root,"public","catalog");
 const manifest=JSON.parse(fs.readFileSync(path.join(base,"manifest.json"),"utf8"));
 const songs=manifest.parts.flatMap(name=>JSON.parse(fs.readFileSync(path.join(base,name),"utf8")));
 for(const id of ["foto-navidad-remix-1340","foto-navidad-nace-la-verdad"]){
   const song=songs.find(s=>s.id===id);
   assert.ok(song,id);
   assert.equal(song.section,"Navidad");
   assert.ok(song.lines.some(l=>l.text&&l.chords.length));
   for(const line of song.lines){
     assert.equal(typeof line.text,"string");
     assert.ok(Array.isArray(line.chords));
     for(const c of line.chords){
       assert.ok(Number.isInteger(c.index)&&c.index>=0&&c.index<=Array.from(line.text).length,id);
       assert.ok(typeof c.symbol==="string"&&c.symbol.trim(),id);
     }
   }
 }
});
