/* Proofmark • Local intent classifier and review policy. No network or persistence.
 * Each line below is one invented training phrase. Equal class priors.
 * Rebuild the weights on load so the entire model can be audited or forked. */
const Proof = (() => {
  const training = {
    intent: [
      'Send the pilot agreement today', 'I will pay for two seats', 'We approved the trial budget',
      'I can sign the purchase order', 'Please send us an invoice', 'Start our paid trial next Monday',
      'Book a demo with our operations lead', 'We will test this with two teams',
      'Let us schedule a kickoff call', 'I have booked a slot on Friday', 'We signed off on the pilot',
      'I will introduce our buyer tomorrow', 'Can you set up a sandbox for us', 'I booked our onboarding session',
      'Please reserve a seat for our head of ops', 'Our team has allocated $700', 'Send over the contract for signature',
      'We are ready to buy', 'We want to start a pilot', 'I can share a dataset on Tuesday',
      'Our director has committed funding', 'We already paid the deposit', 'We can run a pilot this week',
      'I will bring my team to the demo'
    ],
    block: [
      'We cannot approve a vendor this quarter', 'We have no budget for software',
      'Legal has blocked the purchase', 'Security review is still pending', 'We need approval from procurement first',
      'Data residency is a deal breaker', 'The rollout is on hold', 'Our budget is frozen',
      'We cannot switch tools yet', 'The price is too expensive', 'We do not plan to buy this',
      'Our CFO rejected the proposal', 'Not interested right now', 'The contract prevents us from switching',
      'Access is restricted by our policy', 'The integration is mandatory', 'We must wait until renewal',
      'We lack permission to share records', 'We would only buy if you add SSO',
      'We can only proceed after compliance signs off', 'Not a priority for our team',
      'There is a hiring freeze', 'We are locked into an annual deal', 'No more trials please'
    ],
    pain: [
      'We waste three hours a week on spreadsheets', 'Our team copies every order by hand',
      'The exports keep failing', 'We lose deals because the handoff is slow',
      'We reconcile invoices manually every Friday', 'Customers complain about missing updates',
      'Someone retypes these records twice a day', 'Pulling reports takes forever',
      'We keep losing track of approvals', 'The backlog costs us money', 'It takes hours to compile the list',
      'We check five systems before we ship', 'We spend all morning cleaning the data',
      'We struggle to keep up with requests', 'Duplicate records are a nightmare', 'We often miss deadlines',
      'The team is frustrated with all the errors', 'Our tools break every week', 'The process is painful and slow',
      'I chase people for updates daily', 'Too many steps in the current workflow', 'Our data is a mess',
      'Most requests take two days to resolve', 'We constantly fix mistakes'
    ],
    praise: [
      'I love the idea', 'This looks really useful', 'I like the design', 'Looks good to me',
      'That sounds great', 'Nice work on this', 'The dashboard is beautiful', 'It seems interesting',
      'This is very clever', 'Love the interface', 'What a great concept', 'Very cool product',
      'I am impressed', 'I can see the potential', 'This would be amazing', 'That looks promising',
      'We like what you are building', 'Nice idea for our industry', 'I would love that',
      'Really exciting stuff', 'It is super intuitive', 'I think your app is awesome',
      'That is a neat solution', 'Your pitch was fantastic'
    ],
    ask: [
      'Can it export to Excel', 'Do you support single sign on', 'Does it work with Slack',
      'What does it cost', 'How much are the plans', 'How do you store data',
      'I would need an API', 'Is there an offline mode', 'Does it have a mobile app',
      'Can we see an example', 'What are the limits', 'Can you add a calendar integration',
      'What about enterprise pricing', 'Which currencies do you support', 'How does it handle errors',
      'Could you explain the workflow', 'Can you import CSV files', 'Is there a discount',
      'How much does onboarding cost', 'Can I change permissions', 'What is included in the price',
      'Do you have documentation', 'Is the dashboard customizable', 'Can I see the reporting features'
    ]
  };
  const words = s => (s.toLowerCase().replaceAll('’',"'").match(/[a-z]+(?:'[a-z]+)?|\d+/g)||[])
    .filter(w=>!('a an the is it our that this we to i on with us in for and you your of my are all have'.split(' ').includes(w)));
  function features(s) {
    const plain=words(s);
    return [...new Set([...plain,...plain.slice(1).map((w,i)=>plain[i]+' '+w)])];
  }
  const labels=Object.keys(training), vocab=new Set();
  const model = labels.map(label=>{
    let n=0; const counts=new Map();
    for (const phrase of training[label]) for (const f of features(phrase)){
      counts.set(f,(counts.get(f)||0)+1); vocab.add(f); n++;
    }
    return {label,counts,n};
  });
  function classify(quote) {
    const x=features(quote).filter(w=>vocab.has(w));
    const scores=model.map(({label,counts,n})=>({label, score:x.reduce((s,f)=>
      s+Math.log(((counts.get(f)||0)+0.35)/(n+vocab.size*0.35)),0),
      terms:x.filter(f=>counts.has(f))})).sort((a,b)=>b.score-a.score);
    const top=scores[0],margin=top.score-scores[1].score;
    const s=quote.toLowerCase().replaceAll('’',"'");
    let tag=top.terms.length && margin>0.55 ? top.label : 'unclear';
    let why=tag==='unclear'?'Too little model evidence': 'Model cues · '+top.terms.slice(0,4).join(', ');
    // Avoid treating common negated obstacles as refusals. Still review in context.
    const riskText=s.replace(/\bno (?:more )?(?:issues?|problems?|blockers?|concerns?|objections?|worries)\b/g, ' ');
    const negative=riskText.match(/\b(?:can['’]?t|cannot|couldn['’]?t|won't|wouldn't|don’t|don't|not|never|no|blocked|pending|on hold|freeze|frozen|rejected|declined|deal[ -]?breaker|until|unless|only if|provided that|depends on|once|would require|requires? (?:a |an )?(?:board|legal|security|compliance|team|procurement|budget)|if (?:our |the )?(?:board|legal|security|compliance|procurement|finance|budget)|(?:legal|lawyers|procurement|compliance|security|finance) (?:must|needs?|has to|have to|still)|subject to|need(?:s)? (?:\w+ ){0,3}approval|waiting (?:for|on)|not yet|out of budget|too expensive)\b/);
    const concrete=s.match(/\b(?:send|sign|invoice|book(?:ed)?|buy|purchase|pilot|pay|paid|trial|kickoff|allocated|deposit|introduce|reserve|approved|commit(?:ted)?|schedule|sandbox|onboarding|order|test|contract|funding|share|demo)\b/);
    const tentative=/\b(if|might|maybe|perhaps|hypothetically|someday|probably|consider|possibly|would|could|later|explore|hope)\b/.test(s);
    const commitment=/\b(please|let's|let us|i will|we will|i'll|we'll|booked|approved|signed|committed|paid|allocated|ready to|i can|we can|reserve|send|schedule|book|start|set up|want to)\b/.test(s);
    if(negative){tag='block'; why='Review guard · “'+negative[0]+'”';}
    else if(concrete && commitment && !tentative && !s.includes('?') && !/\b(love|like|great|nice|cool|beautiful)\b/.test(s)){
      tag='intent'; why='Concrete next step · “'+concrete[0]+'”';
    } else if (tag==='block' && riskText!==s) {tag='unclear';why='Negated obstacle, check context';}
    else if (tag==='intent') {tag='unclear';why='No firm commitment detected';}
    else if(s.includes('?') && tag!=='block'){tag='ask';why='Question, not a commitment';}
    return {quote,tag,why,model:top.terms.length?top.label:'unknown',margin:+margin.toFixed(2)};
  }
  const names={intent:'Commitment',block:'Possible blocker',pain:'Pain point',praise:'Praise',ask:'Question',unclear:'Unclear'};
  const actions={invite:'Propose a pilot',verify:'Ask a question',hold:'Hold for now'};
  function decision(evidence) {
    const has=k=>evidence.some(q=>q.tag===k);
    if(has('block') && has('intent')) return ['verify','Mixed signals','A next step and a potential blocker appear together. Check the blocker before proposing dates.'];
    if(has('block')) return ['hold','Blocked','A possible constraint or refusal needs review. Check for negation or a condition in the quote.'];
    if(has('intent')) return ['invite','Next step','A concrete action was mentioned. Confirm the owner and scope before making an offer.'];
    if(has('pain')||has('ask')) return ['verify','Open question','There is a problem or question, but no firm next step. Ask for a recent example.'];
    if(has('praise')) return ['hold','Praise only','Positive words alone are weak evidence of willingness to pay. Look for a concrete action.'];
    return ['hold','Unclear','There is too little evidence to infer intent. Check the source or collect another note.'];
  }
  function analyze(raw){
    if (raw.length>24000) throw Error('Use up to 24,000 characters per batch.');
    const groups=new Map(), problems=[];
    let duplicates=0;
    raw.split(/\r?\n/).forEach((l,i)=>{
      if(!l.trim())return;
      const m=l.trim().match(/^([^|]{1,48})\|(.+)$/);
      if(!m||!m[1].trim()||!m[2].trim()){problems.push(i+1);return;}
      const account=m[1].trim().replace(/\s+/g,' '), id=account.toLowerCase();
      if(!groups.has(id))groups.set(id,{account,evidence:[],sources:[],seen:new Set()});
      const g=groups.get(id);
      const note=m[2].trim();
      g.sources.push({line:i+1,note});
      // Preserve exact spans, including decimal numbers and punctuation.
      const spans=note.split(/(?<=[.!?;])\s+|\s+(?=(?:but|however|except|although|yet)\s)/i);
      for (let quote of spans) {
        quote=quote.trim(); if(!quote)continue;
        const key=quote.toLowerCase().replace(/\s+/g,' ');
        if(g.seen.has(key)){duplicates++;continue;}
        g.seen.add(key);
        g.evidence.push({line:i+1,...classify(quote)});
      }
    });
    if(problems.length)throw Error('Check line '+problems.slice(0,8).join(', ')+'. Use Account | customer quote. No lines were skipped.');
    if(!groups.size)throw Error('Paste at least one customer note, or load a sample.');
    if(groups.size>40)throw Error('Review up to 40 accounts at once. Split this batch into smaller groups.');
    const items=[...groups.values()].map(({account,evidence,sources})=>{
      const [suggestion,signal,why]=decision(evidence);
      return {account,evidence,sources,suggestion,signal,why};
    });
    return {items,duplicates,spans:items.reduce((n,i)=>n+i.evidence.length,0)};
  }
  function exportReview(batch,answers){
    if(!batch.items.length||batch.items.some((item,i)=>!(Object.hasOwn(actions,answers[i]?.action??'')&&
      answers[i]?.reason?.trim()?.length>=8 && Number.isInteger(answers[i].cite) && item.evidence[answers[i].cite])))
      throw Error('Each account needs a decision, selected quote and a reason.');
    return batch.items.map(({account,suggestion,evidence,signal,sources},i)=>{
      const {action,reason,cite}=answers[i];
      return {account,decision:actions[action],reason:reason.trim(),cited:evidence[cite],suggestion:actions[suggestion],
        override:action!==suggestion,signal,evidence,sources};
    });
  }
  return {classify,analyze,exportReview,actions,names,training};
})();
if(typeof module!=='undefined') module.exports=Proof;
