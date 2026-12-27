import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
let pass=0,fail=0;
function run(input,argFile){
  const args=[path.join(dir,'main.ts')];
  if(argFile){const f=path.join(os.tmpdir(),'b4-'+process.pid+'-'+Math.random()+'.txt');fs.writeFileSync(f,input);args.push(f);
    const r=spawnSync(process.execPath,args);fs.unlinkSync(f);return r;}
  return spawnSync(process.execPath,args,{input});
}
function eq(name,input,expected,argFile=false){
  const r=run(input,argFile);const got=r.stdout;
  const exp=Buffer.isBuffer(expected)?expected:Buffer.from(expected);
  if(r.status===0&&got.equals(exp)){pass++;console.log('ok',name)}
  else{fail++;console.log('FAIL',name,'status',r.status,'got',JSON.stringify(got.toString()),'exp',JSON.stringify(exp.toString()),r.stderr.toString())}
}
function done(){console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)}

eq('basic trailing','abc\ndef\n','cba\nfed\n');
eq('no trailing','abc\ndef','cba\nfed');
eq('empty','','');
eq('single newline','\n','\n');
eq('blank lines','ab\n\ncd\n','ba\n\ndc\n');
eq('emoji code points','a\u{1F600}b\n\u{1F1E6}\u{1F1E7}x','b\u{1F600}a\nx\u{1F1E7}\u{1F1E6}');
eq('combining marks are code points','e\u0301!','!\u0301e');
eq('spaces preserved',' a b \n',' b a \n');
eq('unicode','héllo\n你好世界','olléh\n界世好你');
eq('only spaces','   ','   ');
console.log('bytes',fs.statSync(path.join(dir,'main.ts')).size);
done();
