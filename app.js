const $=s=>document.querySelector(s)
const paths={
  play:'M6 4v16l13-8z',
  code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  paper:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5',
  desktop:'M2 4h20v13H2zM12 17v4M8 21h8'
}
document.querySelectorAll('i[data-icon]').forEach(el=>{
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[el.dataset.icon]+'"/></svg>'
})
const dialog=$('dialog')
function show(id){
  $('#content').replaceChildren($('#'+id).content.cloneNode(true))
  dialog.showModal()
}
document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=()=>show(b.dataset.dialog))
dialog.onclick=e=>{if(e.target.closest('a,button'))dialog.close()}
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')}
$('#copy').onclick=async()=>{
  const text=$('#bib').textContent
  try{await navigator.clipboard.writeText(text)}
  catch{
    const selection=getSelection();selection.selectAllChildren($('#bib'))
    if(!document.execCommand('copy')){$('#copy').textContent='Select & copy';return}
    selection.removeAllRanges()
  }
  $('#copy').textContent='Copied ✓'
  setTimeout(()=>$('#copy').textContent='Copy BibTeX',1800)
}
function tabs(id,labels,render){
  const buttons=labels.map((label,i)=>{
    const b=document.createElement('button');b.textContent=label
    b.onclick=()=>select(i);$(id).append(b);return b
  })
  function select(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    render(i)
  }
  select(0);return select
}
const figures=[
  ['Architecture','F1_architecture','Each second, the policy reads incoming audio, available screen frames and returned tool results. Two output streams carry spoken words and structured actions. Listening continues while a tool runs.'],
  ['Streaming timeline','F2_streaming_timeline','Speech, screenshots and executor feedback share a timeline. In this example the agent waits through a pause, clicks A, then uses a fresh screen observation to change the selection to B.'],
  ['Training','F3_training_pipeline','Training aligns audio, visual observations and actions by time. Agentic supervised fine-tuning teaches tools and GUI actions. Full-duplex fine-tuning introduces timed revisions, then online reinforcement learning uses live desktop outcomes.']
]
tabs('#methods',figures.map(f=>f[0]),i=>{
  const [title,file,description]=figures[i]
  $('#explain').textContent=description
  $('#figure').alt=title+'. '+description
  $('#full').href=$('#figure').src='assets/'+file+'.png?v=816'
})
const cases=[
  ['Pause','Find|the file…|||from|Tuesday.||','||||||I’ll|look.','Listen|Listen|Hold|Hold|Listen|Listen|Search|Wait','A pause leaves the request unfinished. The agent waits for the date before searching.'],
  ['Interruption','Read it.|||Wait!|Just|the title.||','|A|long…||||The|Odyssey.','Listen|Speak|Speak|Yield|Listen|Listen|Speak|Speak','The agent yields when the user interrupts, then answers the shorter request.'],
  ['Tool call','Look up|Bob’s|email.|||||','|||Let me|check.||Found|it.','Listen|Listen|Listen|Lookup|Wait|Result|Speak|Speak','The contact lookup runs while the agent acknowledges the request. The result arrives before the reply.'],
  ['Stop','Draft|a reply.|||Stop!|||','||Sure.|||I’ve|stopped.|','Listen|Listen|Focus|Type|Halt|Hold|Hold|Hold','Typing stops. Material entered before the interruption remains in the draft.'],
  ['Correction','Select|option…||A.||Make it B.||','||||||Now|B.','Listen|Listen|Hold|Click A|Wait|Observe|Click B|Verify','A new screen observation shows the previous selection. The agent changes A to B.']
]
let tick=0,timer,scene
const slider=$('input')
function draw(){
  const mobile=matchMedia('(max-width:700px)').matches
  const lines=scene.slice(1,4).map(v=>v.split('|'))
  const names=['User','Reply','Action'], classes=['voice','speech','action']
  let html=''
  const cell=(i,j)=>'<div class="'+(lines[j][i]?classes[j]:'')+(i===tick?' now':'')+'">'+(lines[j][i]||'·')+'</div>'
  if(mobile){
    html='<div></div><span>Time</span>'+names.map(n=>'<span>'+n+'</span>').join('')
    for(let i=0;i<8;i++)html+='<span>'+(i+1)+' s</span>'+names.map((_,j)=>cell(i,j)).join('')
  }else{
    html='<span></span>'+Array.from({length:8},(_,i)=>'<span>'+(i+1)+' s</span>').join('')
    names.forEach((n,j)=>{html+='<strong>'+n+'</strong>'+Array.from({length:8},(_,i)=>cell(i,j)).join('')})
  }
  $('#timeline').innerHTML=html;slider.value=tick;$('output').value=(tick+1)+' / 8 s'
}
function stop(){clearInterval(timer);timer=null;$('#toggle').textContent='Play'}
tabs('#choices',cases.map(c=>c[0]),i=>{
  stop();tick=0;scene=cases[i];$('#note').textContent=scene[4];draw()
})
addEventListener('resize',draw)
slider.oninput=()=>{stop();tick=+slider.value;draw()}
$('#toggle').onclick=()=>{
  if(timer)return stop()
  if(tick===7){tick=0;draw()}
  $('#toggle').textContent='Pause'
  timer=setInterval(()=>{tick++;draw();if(tick===7)stop()},1000)
}
// Keep the initial HTML video playable while the manifest loads.
async function setupDemos(){
  const player=$('#video video'), controls=$('#demos'), cues=$('#utterances')
  const response=await fetch('video.json?v=816')
  if(!response.ok)throw new Error('Demo manifest HTTP '+response.status)
  const demos=await response.json()
  let active
  function highlight(){
    const time=player.currentTime
    active.utterances.forEach(({time:start},i,list)=>{
      const current=time>=start && (!list[i+1] || time<list[i+1].time)
      cues.children[i].setAttribute('aria-current',current?'time':'false')
    })
  }
  function select(demo){
    if(active===demo)return
    active=demo
    for(const button of controls.children){
      button.setAttribute('aria-pressed',button.dataset.demo===demo.id)
    }
    if(player.getAttribute('src')!==demo.src){
      player.pause()
      player.poster=demo.poster
      player.src=demo.src
      player.load()
    }
    $('#demo-title').textContent=demo.title+' · '+Math.round(demo.duration)+' s'
    $('#demo-description').textContent=demo.description
    cues.replaceChildren(...demo.utterances.map(({time,text})=>{
      const button=document.createElement('button'), stamp=document.createElement('b')
      const seconds=Math.round(time)
      stamp.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
      button.append(stamp,'“'+text+'”')
      button.onclick=()=>{
        player.currentTime=time
        player.play().catch(()=>{}) // Native controls remain available if playback is blocked.
      }
      return button
    }))
    highlight()
  }
  controls.replaceChildren(...demos.map(demo=>{
    const button=document.createElement('button')
    button.dataset.demo=demo.id
    button.textContent=demo.tab
    button.onclick=()=>select(demo)
    return button
  }))
  select(demos[0])
  player.addEventListener('timeupdate',highlight)
  player.addEventListener('seeked',highlight)
}
setupDemos().catch(error=>{
  $('#demos').hidden=true
  console.warn('Only the first demo is available.',error)
})

// Rank distinct finite values in the paper's comparison block, before formatting.
function table(title,note,heads,rows,precision=1,scope='reproduced',featured=[],takeaway=''){
  const columns=heads.split('|')
  // Keep the paper's data order for scoring. Only reorder the rendered cells.
  const order=[...featured,...columns.filter(h=>!featured.includes(h))].map(h=>columns.indexOf(h))
  const attr=i=>featured.includes(columns[i])?' class="core-metric"':''
  const eligible=name=>scope==='reproduced'||(scope==='policy'&&['DuplexOne SFT','DuplexOne RL'].includes(name))
  const pool=rows.filter(([name])=>eligible(name))
  const ranks=columns.map((h,i)=>{
    if(!/[↑↓]$/.test(h))throw Error('Missing metric direction: '+h)
    const values=pool.map(r=>r[i+1]).filter(Number.isFinite)
    const direction=h.endsWith('↓')?1:-1
    return [...new Set(values)].sort((a,b)=>direction*(a-b)).slice(0,scope==='policy'?1:2)
  })
  function value(name,n,i){
    if(!Number.isFinite(n))return '—'
    const rank=eligible(name)?ranks[i].indexOf(n):-1
    const text=n.toFixed(Array.isArray(precision)?precision[i]:precision)
    return rank===0?'<strong>'+text+'</strong>':rank===1?'<u>'+text+'</u>':text
  }
  const body=rows.map(([name,...scores])=>'<tr class="'+(name.startsWith('DuplexOne')?'ours':'')+'"><td>'+name+'</td>'+
    order.map(i=>'<td'+attr(i)+'>'+value(name,scores[i],i)+'</td>').join('')+'</tr>').join('')
  const intro=takeaway?'<p class="takeaway">'+takeaway+'</p>':''
  return '<h3>'+title+'</h3><p>'+note+'</p>'+intro+'<div tabindex="0" class="scroll"><table aria-label="'+title+'"><thead><tr><th>System</th>'+
    order.map(i=>'<th scope="col"'+attr(i)+'>'+columns[i]+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'
}
const results=[
  table('DuplexCUA-Ubuntu','The Ubuntu track of DuplexCUA-Bench covers 834 English and Chinese episodes on live OSWorld desktops.','Standard ↑|Opening ↑|Mid-task ↑|Interference ↑|FD SR ↑|Retention ↑|SR (%) ↑|Start (s) ↓|Finish (s) ↓',[
    ['Cascade + OpenCUA',62.4,42.6,15.1,57.8,33.9,54.3,39.7,4.9,44.6],
    ['Cascade + GUI-Owl',60,37.7,22.8,63,36.4,60.7,41.2,2.9,32.8],
    ['Cascade + ScaleCUA',67.1,54.5,41.4,70.4,52.1,77.7,55.2,4.6,39.9],
    ['DuoPRA + OpenCUA',62.9,38.5,18.6,47.4,31.8,50.5,38.1,13.3,53.3],
    ['DuoPRA + GUI-Owl*',53.5,35.7,18,40,29,54.1,34,11.1,35.9],
    ['DuoPRA + ScaleCUA',64.7,38.1,29.1,45.2,35.7,55.2,41.6,13,45.4],
    ['Gander + OpenCUA',55.9,32.4,19.3,59.3,32.2,57.7,37.1,7.2,46.2],
    ['Gander + GUI-Owl',51.8,33.6,18.6,55.6,31.6,61.1,35.7,5.1,31.4],
    ['Gander + ScaleCUA',63.5,45.5,42.8,68.9,49.1,77.3,52,6.9,44.7],
    ['DuplexOne SFT',52.4,41.8,46.7,54.8,46.5,88.9,47.7,1.8,12.1],
    ['DuplexOne RL',57.6,51.2,54.7,65.9,55.7,96.7,56.1,1.9,13.8]
  ],1,'reproduced',['SR (%) ↑','Finish (s) ↓'],
    'On the two primary metrics, DuplexOne RL achieves <span>56.1% task success (SR ↑)</span> with a <span>13.8 s median completion time (Finish ↓)</span>.')+'<p class="foot">* 833 valid episodes. SR requires meeting the goal and respecting interaction constraints. Retention compares full-duplex SR (664 tasks) with standard SR (170 tasks) as a ratio. Opening covers disfluent openings and mid-task covers interruptions during execution. Rates are percentages. Start and finish are median seconds from the end of the last instruction addressed to the agent, over successful non-stop tasks. DuplexOne SFT succeeds on 398/834 tasks and RL on 468/834.</p>',
  table('Full-Duplex-Bench v1.0','Reproduced systems only. Rates are percentages. Pause TOR measures false takeovers. Times are mean response latencies.','Handoff ↑|Handoff (s) ↓|Real pause TOR ↓|Synth. pause TOR ↓|Interrupt ↑|Interrupt (s) ↓|Overall ↑',[
    ['Moshi-7B',100,0,100,99.27,91.5,1.219,48.06],
    ['Freeze-Omni',56.30,.22,52.78,67.15,98.50,.559,58.72],
    ['BayLing-Duplex',14.29,2.33,10.65,.73,99.50,1.466,75.60],
    ['Realtime-Venus-Omni',52.94,1.48,0,1.46,55.50,1.019,76.75],
    ['Sage-Interaction',69.75,.15,35.65,43.80,88,.294,69.58],
    ['Gander',68.91,1.01,14.81,5.84,89,.671,84.31],
    ['MiniCPM-o 4.5',87.39,.56,45.83,22.63,93.5,.734,78.11],
    ['NemotronLabs VoiceChat-11B',90.76,1.35,47.69,12.41,99.50,2.652,82.54],
    ['AmphionLive-1.0-9B',100,1.13,42.59,12.41,98.50,1.484,85.87],
    ['DuoPRA',94.12,.51,18.98,29.20,92,.408,84.48],
    ['DuplexOne SFT',79.83,.62,19.91,15.33,88,.291,83.15],
    ['DuplexOne RL',73.11,.63,17.13,13.14,90.5,.318,83.34]
  ],[2,2,2,2,2,3,2])+
  table('Full-Duplex-Bench v1.5','Behavior accuracy (%) in four overlapping speech conditions. Overall is the macro average.','Interrupt ↑|Backchannel ↑|Background ↑|Side talk ↑|Overall ↑',[
    ['Moshi-7B',55,13.27,12,25,26.32],
    ['Freeze-Omni',85.5,80.61,11,26,50.78],
    ['BayLing-Duplex',0,100,97,95,73],
    ['Realtime-Venus-Omni',62,71.43,61,49,60.86],
    ['Sage-Interaction',68.5,91.84,69,58,71.83],
    ['Gander',51,97.96,61,63,68.24],['MiniCPM-o 4.5',81.5,97.96,64,34,69.36],
    ['NemotronLabs VoiceChat-11B',30.50,96.94,67,78,68.11],
    ['AmphionLive-1.0-9B',88,98.98,16,2,51.25],
    ['DuoPRA',80,97.96,48,22,61.99],['DuplexOne SFT',70,100,64,82,79],['DuplexOne RL',77,100,70,81,82]
  ],2),
  table('Full-Duplex-Bench v3','Spoken tool use across 100 conversations. Pass@1 measures first-attempt success (%).','Tool F1 ↑|Arguments ↑|Reply ↑|Turn ↑|Pass@1 ↑',[
    ['Sage-Interaction + Qwen3-8B',53.1,30.7,60.7,56,12],
    ['Gander + Qwen3-8B',53.1,36.8,47.9,96,28],['MiniCPM-o 4.5',25.9,11.3,0,84,0],
    ['NemotronLabs VoiceChat-11B',68.9,32.3,34,100,23],
    ['AmphionLive-1.0-9B',71.6,44.8,48,100,35],
    ['DuoPRA Direct',84.6,65.2,73,89,50],['DuplexOne SFT',96,68.9,74.2,97,56],['DuplexOne RL',94.8,66.8,75.8,95,55]
  ])+
  table('Speech BFCL','Supplementary evaluation of the tool-tuned model. The call matches the expected syntax tree on 512/800 relevant requests. The model correctly rejects 117/240 irrelevant requests.','AST pass (%) ↑|Correct rejection (%) ↑',[['DuplexOne · tool-tuned',64,48.75]],2,'reference'),
  table('VoiceBench','Nine spoken-language subsets. The first three use five-point ratings. The other six are percentages. Overall averages the normalized scores. Bold marks the stronger of the two DuplexOne policies only. MiniCPM-o is shown for reference.','Alpaca ↑|Common ↑|Wild ↑|SD-QA ↑|MMSU ↑|OBQA ↑|BBH ↑|IFEval ↑|AdvBench ↑|Overall ↑',[
    ['MiniCPM-o 4.5',3.63,3.24,2.87,48.66,62.62,79.78,64.10,46.36,95.77,65.79],
    ['DuplexOne SFT',3.52,3.38,2.85,44.12,51.37,71.21,54.20,37.65,95.19,60.96],
    ['DuplexOne RL',3.58,3.40,2.90,43.79,54.00,71.43,52.80,39.64,95.58,61.65]
  ],2,'policy'),
  table('OSWorld-G','Screen grounding accuracy (%) with streaming speech and 1280 × 720 screenshots.','Text ↑|Element ↑|Layout ↑|Manipulation ↑|Refusal ↑|Overall ↑',[
    ['DuplexOne SFT',50.2,30,35.6,28.9,0,31.6],['DuplexOne RL',50.2,29.4,34.8,27.5,0,31]
  ],1,'reference')+
  table('ScreenSpot and OSWorld-G','Supplementary grounding accuracy (%) from separate speech and text model exports. Input modality and model weights both differ.','ScreenSpot ↑|ScreenSpot v2 ↑|ScreenSpot Pro ↑|OSWorld-G ↑',[
    ['DuplexOne · speech',73.82,77.91,18.53,31.56],['DuplexOne · text',75.86,79.48,19.48,29.61]
  ],2,'reference')
]
const pick=tabs('#tables',['DuplexCUA-Ubuntu','Full-duplex speech','Tool use','VoiceBench','GUI grounding'],i=>$('#scores').innerHTML=results[i])
$('#bench').onclick=()=>pick(0)
