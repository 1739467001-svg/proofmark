const assert=require('node:assert/strict'),p=require('./engine.js');
const tests={
 intent:['We approved your proposal.','Please send the contract on Tuesday.','I will introduce the buyer.','Book the next onboarding call.','I can pay for four accounts.','We signed the order yesterday.'],
 block:['No funds this quarter.','Procurement blocked the trial.','Our security review is pending.','We cannot use this tool.','Budget is frozen for winter.','A pilot depends on approval.'],
 pain:['We waste two hours every day.','Reports take forever.','We manually track every invoice.','We lose time copying records.','My team keeps making mistakes.','I spend the morning fixing spreadsheets.'],
 praise:['This is a nice concept.','Very clever solution.','I really love this dashboard.','The interface is beautiful.','Your product sounds good.','Cool idea.'],
 ask:['Does it handle refunds?','Is setup included?','How does migration work?','Could we connect Jira?','How much for five users?','Do you sell premium support?']
};
let total=0,right=0;const misses=[];
for(const [tag,lines] of Object.entries(tests))for(const line of lines){
 const pred=p.classify(line);total++;
 if(tag===pred.tag)right++; else misses.push({line,tag,predicted:pred.tag});
}
console.log({right,total,misses});
const a=p.analyze('North | Send me an invoice.\nnorth | Send me an invoice.\n North | No budget.\nWest | Great idea.');
assert.equal(a.items.length,2);
assert.equal(a.duplicates,1);
assert.equal(a.items[0].suggestion,'verify');
assert.equal(a.items[1].suggestion,'hold');
assert.equal(a.items[0].evidence[1].line,3);
assert.equal(a.items[0].evidence[1].quote,'No budget.');
assert.throws(()=>p.analyze('   '));
assert.throws(()=>p.analyze('Valid | note\nbad'));
assert.throws(()=>p.analyze('a | '+ 'x'.repeat(24000)));
assert.throws(()=>p.analyze(Array.from({length:41},(_,i)=>i+' | x').join('\n')));
assert.throws(()=>p.exportReview(a,[]));
const r={action:'hold',reason:'No budget yet',cite:1};
assert.throws(()=>p.exportReview(a,[r]));
assert.throws(()=>p.exportReview(a,[r,{...r,cite:0,reason:'ok'}]));
assert.throws(()=>p.exportReview(a,[r,{...r,cite:9}]));
assert.throws(()=>p.exportReview(a,[r,{...r,cite:0,action:'send'}]));
assert.equal(p.exportReview(a,[r,{...r,cite:0}])[0].override,true);
for(const quote of ['We will not buy.','If we can pay we might buy.','Maybe we will start a pilot.','Can we start a trial?','Love the pilot.','No pilot for now.','未知的内容'])assert.notEqual(p.classify(quote).tag,'intent',quote);
assert.equal(p.analyze('A | We approved $1.50 today.').items[0].evidence.length,1);
console.log('Policy, abstention, provenance, merge and export checks passed.');

const stress=[
 ['No problem, send the agreement.', 'intent'],
 ['We would love that if procurement ever lets us.', 'block'],
 ['No blockers remain. Please send the order.', 'intent'],
 ['I approve, said nobody ever.', 'block'],
 ['We are paying through the nose for support.', 'pain'],
 ['That is cool, I guess.', 'praise'],
 ['Buying this would require a board vote.', 'block'],
 ['Our lawyers need to get back to us.', 'block'],
 ['Do not schedule anything.', 'block'],
 ['I can sign once compliance gives permission.', 'block'],
 ['The invoice was a mistake.', 'pain'],
 ['How many teams can join?', 'ask']
];
const gaps=stress.map(([quote,target])=>({quote,target,predicted:p.classify(quote).tag})).filter(s=>s.predicted!==s.target);
console.log('Stress probes',stress.length-gaps.length,'/',stress.length,'matched. Differences',gaps);
const times=[];
for(let j=0;j<220;j++){
 const batch=Array.from({length:20},(_,i)=>'Buyer '+i+' | '+Object.values(tests).map(arr=>arr[(i+j)%6]).join(' ')).join('\n');
 let start=performance.now();
 const evaluated=p.analyze(batch);
 assert.equal(evaluated.spans,100);
 if(j>=20)times.push(performance.now()-start);
}
times.sort((a,b)=>a-b);
console.log('20 accounts / 100 spans / 200 runs, model compiled once. Wall time in ms', {median:times[99],p95:times[189],node:process.version,platform:process.platform,arch:process.arch});
