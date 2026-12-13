import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
const ff=(file,...args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,...args,'-'],{encoding:'utf8'});
const frames=file=>ff(file,'-map','0:v','-an','-f','framemd5').split('\n').filter(s=>s.startsWith('0,'));
const audio=file=>ff(file,'-map','0:a','-c:a','copy','-f','hash');
const original='public/film/';
const edited='out/';
for(const name of ['afterglow.mp4','cabin.mp4']){
 assert.equal(audio(original+name),audio(edited+name));
 console.log(name,'unchanged audio',audio(edited+name).trim());
}
const before=frames(original+'afterglow.mp4'), after=frames(edited+'afterglow.mp4');
assert.equal(before.length,768);
assert.equal(after.length,768);
const insert=frames('insert.mp4');
assert.equal(insert.length,144);
for (const [i,row] of after.entries()) {
 if(i>=336&&i<480)assert.equal(row.split(',').at(-1),insert[i-336].split(',').at(-1));
 else assert.equal(row,before[i]);
}
console.log('All 624 exterior and engine frames match the source and 144 cockpit frames match the new cut.');
