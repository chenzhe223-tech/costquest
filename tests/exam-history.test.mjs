import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
function run(source,check){
 const names=['validExamRecord','assess','unresolvedWrong'];
 const lines=names.map(n=>source.split('\n').find(l=>l.trim().startsWith('function '+n+'(')));
 if(lines.some(l=>!l))throw Error('Exam functions not found');
 const load=new Function('examBank','examMapping',lines.join('\n')+';return {validExamRecord,assess,unresolvedWrong}');
 const mapping={foundation:[0,1,2],'stage-0':[3]};
 const f=load([0,1,2,3],mapping);
 const old={node:'foundation',questions:[0,1],points:1,total:2,wrong:[1],at:'2026-12-03T00:00:00Z'};
 const pass={...old,points:2,wrong:[]};
 const full={...old,questions:[0,1,2],points:3,total:3,wrong:[]};
 const partial={...old,questions:[0,2],points:2,total:2,wrong:[]};
 check(f.validExamRecord(old,mapping),'old snapshot survives expansion');
 check(!f.validExamRecord({...old,questions:[0,0]},mapping),'duplicate question rejected');
 check(!f.validExamRecord({...old,wrong:[3]},mapping),'wrong outside snapshot rejected');
 check(!f.validExamRecord({...old,points:3},mapping),'invalid score rejected');
 check(!f.validExamRecord({...old,at:'bad'},mapping),'invalid timestamp rejected');
 check(f.assess('foundation',[0,1],[pass],[0,1]).attempts===1,'historical attempt counted');
 check(f.assess('foundation',[0,1],[pass],[0,1]).best===null,'old score not current best');
 check(!f.assess('foundation',[0,1],[pass],[0,1]).passed,'old pass not current pass');
 check(f.assess('foundation',[0,1],[full],[0,1]).passed,'current full pass');
 check(!f.assess('foundation',[0,1],[full],[0]).passed,'practice prerequisite');
 check(JSON.stringify(f.unresolvedWrong([old,partial]))==='[1]','untested wrong retained');
 check(f.unresolvedWrong([old,full]).length===0,'correct retest clears wrong');
}
let count=0;
run(readFileSync(new URL('../index.html',import.meta.url),'utf8'),(ok,msg)=>{assert.ok(ok,msg);count++});
console.log(count+' exam history assertions passed');
