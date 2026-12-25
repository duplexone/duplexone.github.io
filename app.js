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
  ['Architecture','F1_architecture','Each second, the policy reads incoming audio, available screen frames and returned tool results, then selects one control mode—listen, speak, delegate or act—on a single shared token stream. Listening continues while tools or GUI actions run.'],
  ['Streaming timeline','F2_streaming_timeline','Speech, screenshots and executor feedback share a 1 Hz timeline. The policy holds listen through a mid-prompt pause, dispatches CLICK(A), waits for the updated screenshot after a mid-flight revision, then issues CLICK(B) and returns to silent listening.'],
  ['Training','F3_training_pipeline','Training aligns audio, visual observations and actions by time. Agentic supervised fine-tuning teaches tools and GUI actions. Full-duplex fine-tuning introduces timed revisions, then online reinforcement learning uses live desktop outcomes.']
]
tabs('#methods',figures.map(f=>f[0]),i=>{
  const [title,file,description]=figures[i]
  $('#explain').textContent=description
  $('#figure').alt=title+'. '+description
  $('#full').href=$('#figure').src='assets/'+file+'.png?v=824'
})
// Keep the initial HTML video playable while the manifest loads.
async function setupDemos(){
  const player=$('#video video'), controls=$('#demos'), cues=$('#utterances')
  const response=await fetch('video.json?v=824')
  if(!response.ok)throw new Error('Demo manifest HTTP '+response.status)
  const demos=await response.json()
  if(!demos.length)return
  controls.hidden=demos.length<=1
  const formatTime=value=>{
    const seconds=Math.round(value)
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  }
  let active
  function playAt(time){
    player.currentTime=time
    player.play().catch(()=>{}) // Native controls remain available if playback is blocked.
  }
  function highlight(){
    const time=player.currentTime + 1e-6 // Account for browser rounding to microseconds.
    const entries=active.chapters ?? active.utterances
    entries.forEach(({time:start},i,list)=>{
      const current=time>=start && time<(list[i+1]?.time ?? active.outroStart ?? Infinity)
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
    const duration=demo.duration>=60 ? formatTime(demo.duration) : Math.round(demo.duration)+' s'
    $('#demo-title').textContent=demo.title+' · '+duration
    $('#demo-description').textContent=demo.description
    const entries=demo.chapters ?? demo.utterances
    cues.replaceChildren(...entries.map(({time,text})=>{
      const button=document.createElement('button'), stamp=document.createElement('b')
      stamp.textContent=formatTime(time)
      button.append(stamp,demo.chapters ? text : '“'+text+'”')
      button.onclick=()=>playAt(time)
      return button
    }))
    highlight()
  }
  if(!controls.hidden)controls.replaceChildren(...demos.map(demo=>{
    const button=document.createElement('button')
    button.dataset.demo=demo.id
    button.textContent=demo.tab
    button.onclick=()=>select(demo)
    return button
  }))
  select(demos[0])
  player.addEventListener('timeupdate',highlight)
  player.addEventListener('seeked',highlight)
  player.addEventListener('ended',highlight)
}
setupDemos().catch(error=>{
  $('#demos').hidden=true
  console.warn('Only the first demo is available.',error)
})

// Preserve the paper’s display precision and per-value ranks, including tied P90s.
const benchmarks=[
  {
    title:'DuplexCUA-Ubuntu',
    description:'Complementing the sister benchmark <a href="https://arxiv.org/abs/2612.32416" target="_blank" rel="noopener">DuplexCUA-Bench ↗</a> (Web and macOS over accessibility trees), DuplexCUA-Ubuntu evaluates screenshot-only, pixel-level desktop collaboration across 834 bilingual live-Ubuntu episodes (833 valid for Duopra + GUI-Owl-1.5-8B-Instruct).',
    takeaway:'DuplexOne RL (9.5B) ranks first in <span>overall success (56.1% Overall SR ↑)</span> and <span>full-duplex success (55.7% FD SR ↑, 96.7% retention)</span>, while completing tasks in <span>13.8 s (median Completion ↓)</span>—2.3–3.9× faster than 11.6B–19.0B cascade and FG–BG baselines.',
    headers:['Paradigm','System','Params','Standard ↑','Disfluent Opening ↑','Mid-Exec. Interrupt. ↑','Interf. ↑','FD SR ↑','Ret. ↑','Overall (SR, %) ↑','Start (P50 / P90, s) ↓','Completion (P50 / P90, s) ↓'],
    core:[9,11],
    groups:[{rows:[
      ["Cascade", "Qwen3-ASR/TTS + OpenCUA-7B", "11.6B", "62.4", "42.6", "15.1", "57.8", "33.9", "54.3", "39.7", "4.9 / 7.8", "44.6 / 91.3"],
      ["Cascade", "Qwen3-ASR/TTS + GUI-Owl-1.5-8B-Instruct", "12.0B", "60.0", "37.7", "22.8", "63.0", "36.4", "60.7", "41.2", "2.9 / 7.0", "32.8 / 71.7"],
      ["Cascade", "Qwen3-ASR/TTS + ScaleCUA-qwen3.5-osworld", "12.7B", "<strong>67.1</strong>", "<strong>54.5</strong>", "41.4", "<strong>70.4</strong>", "<u>52.1</u>", "77.7", "<u>55.2</u>", "4.6 / 8.8", "39.9 / 120.2"],
      ["FG–BG", "Duopra + OpenCUA-7B", "17.8B", "62.9", "38.5", "18.6", "47.4", "31.8", "50.5", "38.1", "13.3 / 15.8", "53.3 / 92.4"],
      ["FG–BG", "Duopra + GUI-Owl-1.5-8B-Instruct<sup>*</sup>", "18.3B", "53.5", "35.7", "18.0", "40.0", "29.0", "54.1", "34.0", "11.1 / 14.6", "35.9 / 75.4"],
      ["FG–BG", "Duopra + ScaleCUA-qwen3.5-osworld", "19.0B", "<u>64.7</u>", "38.1", "29.1", "45.2", "35.7", "55.2", "41.6", "13.0 / 17.3", "45.4 / 127.4"],
      ["FG–BG", "Gander + OpenCUA-7B", "17.8B", "55.9", "32.4", "19.3", "59.3", "32.2", "57.7", "37.1", "7.2 / 8.7", "46.2 / 73.4"],
      ["FG–BG", "Gander + GUI-Owl-1.5-8B-Instruct", "18.3B", "51.8", "33.6", "18.6", "55.6", "31.6", "61.1", "35.7", "5.1 / 7.7", "31.4 / 64.1"],
      ["FG–BG", "Gander + ScaleCUA-qwen3.5-osworld", "19.0B", "63.5", "45.5", "42.8", "<u>68.9</u>", "49.1", "77.3", "52.0", "6.9 / 11.1", "44.7 / 108.1"],
      ["End-to-End", "DuplexOne SFT", "9.5B", "52.4", "41.8", "<u>46.7</u>", "54.8", "46.5", "<u>88.9</u>", "47.7", "<strong>1.8</strong> / <strong>2.3</strong>", "<strong>12.1</strong> / <strong>19.3</strong>"],
      ["End-to-End", "DuplexOne RL", "9.5B", "57.6", "<u>51.2</u>", "<strong>54.7</strong>", "65.9", "<strong>55.7</strong>", "<strong>96.7</strong>", "<strong>56.1</strong>", "<u>1.9</u> / <strong>2.3</strong>", "<u>13.8</u> / <u>22.4</u>"]
    ]}],
    notes:[
      'Success rate (SR, %) requires both a verified final OS state and compliance with the interaction rules. FD SR covers 664 full-duplex tasks. Ret. is FD SR divided by Standard, expressed as a percentage using unrounded rates.',
      'Start and Completion show P50 / P90 seconds from the end of the last agent-directed prompt for successful episodes excluding the “stop” condition. Params counts the full speech and GUI stack. FG and BG denote the speech frontend and GUI backend.',
      '<sup>*</sup> Duopra + GUI-Owl-1.5-8B-Instruct had 833 valid episodes.'
    ]
  },
  {
    title:'Full-Duplex-Bench v3',
    description:'Multi-step spoken tool calling on Full-Duplex-Bench v3 (N = 100 human-recorded sessions across 79 scenarios, 4 service domains, and 12 mock APIs).',
    takeaway:'In our reproduced LiveKit streaming evaluation, DuplexOne SFT and DuplexOne RL rank first and second across all open-weight systems with <span>56% and 55% Pass@1 ↑</span> and <span>96.0% and 94.8% Tool F1 ↑</span>.',
    headers:['Paradigm','System','Tool F1 ↑','Args ↑','Reply ↑','Turn ↑','Pass@1 (%) ↑'],
    core:[2,6],
    groups:[{name:'Published results',rows:[
      ["Proprietary", "GPT-Realtime", "87.6", "68.0", "79.2", "96", "60"],
      ["Proprietary", "Gemini 4 Live", "—", "—", "—", "—", "59.0"],
      ["Proprietary", "Doubao-Seed-Realtime-1.0", "—", "—", "—", "—", "56.0"],
      ["Proprietary", "Qwen3.8-Omni-Flash-Realtime", "—", "—", "—", "—", "56.0"],
      ["Proprietary", "Gemini 3.1 Flash Live", "81.7", "58.8", "71.8", "78", "54"],
      ["Proprietary", "Gemini 2.5 Flash Live", "78.6", "59.3", "55.4", "92", "49"],
      ["Proprietary", "GPT-Live-1", "—", "—", "—", "—", "45.0"],
      ["Offline Chat<sup>*</sup>", "Realtime-Venus-Omni<sup>*</sup>", "86.0", "53.1", "—", "—", "43"],
      ["Offline Chat<sup>*</sup>", "Realtime-Venus-Audio<sup>*</sup>", "82.0", "52.2", "—", "—", "42"],
      ["FG–BG (3rd-party)<sup>§</sup>", "Realtime-Venus-Omni + Venus live wrapper", "5.1", "3.3", "—", "—", "1.0"],
      ["FG–BG (3rd-party)<sup>§</sup>", "Realtime-Venus-Audio + Qwen3-8B", "9.5", "5.9", "22.9", "—", "4.7"],
      ["End-to-End", "NemotronLabs VoiceChat-11B", "82.5", "42.2", "—", "—", "33"],
      ["End-to-End", "Duopra Direct", "76.7", "56.2", "66.3", "—", "47.7"],
      ["End-to-End", "MiniCPM-o 5.5 (35B-A3B, API)<sup>†</sup>", "—", "—", "—", "—", "60.0"]
    ]},{name:'Reproduced results',rows:[
      ["FG–BG", "Sage-Interaction + Qwen3-8B", "53.1", "30.7", "60.7", "56", "12"],
      ["FG–BG", "Gander + Qwen3-8B", "53.1", "36.8", "47.9", "96", "28"],
      ["End-to-End", "MiniCPM-o 4.5", "25.9", "11.3", "0.0", "84", "0"],
      ["End-to-End", "NemotronLabs VoiceChat-11B", "68.9", "32.3", "34.0", "<strong>100</strong>", "23"],
      ["End-to-End", "AmphionLive-1.0-9B", "71.6", "44.8", "48.0", "<strong>100</strong>", "35"],
      ["End-to-End", "Duopra Direct", "84.6", "65.2", "73.0", "89", "50"],
      ["End-to-End", "DuplexOne SFT", "<strong>96.0</strong>", "<strong>68.9</strong>", "<u>74.2</u>", "<u>97</u>", "<strong>56</strong>"],
      ["End-to-End", "DuplexOne RL", "<u>94.8</u>", "<u>66.8</u>", "<strong>75.8</strong>", "95", "<u>55</u>"]
    ]}],
    notes:[
      'Tool F1, Args (argument accuracy) and Reply (helpfulness and faithfulness) cover sessions with a spoken reply. Turn and Pass@1 cover all 100 sessions. All scores are percentages.',
      'All eight reproduced systems used the same real-time LiveKit replay and mock APIs. Parakeet-TDT-0.6B-v2 transcribed recorded replies for scoring by Qwen3.8-27B at temperature 0 with thinking disabled.',
      '<sup>*</sup> Offline chat provides the complete recording and tool schemas in one prompt. <sup>§</sup> Third-party reruns streamed audio in chunks without turn boundaries, yielding 1.0% and 4.7% Pass@1.',
      '<sup>†</sup> MiniCPM-o 5.5 was a concurrent 35B-A3B MoE API release. Its weights were unavailable at evaluation time. Only Pass@1 was reported.'
    ]
  },
  {
    title: 'Full-Duplex-Bench v1.5',
    description: 'Overlap discrimination on Full-Duplex-Bench v1.5 (N = 498 clean/overlap session pairs: Interrupt n = 200, Backchannel n = 98, Background n = 100, Side talk n = 100).',
    takeaway: 'Among reproduced open-weight streaming systems, DuplexOne RL and DuplexOne SFT rank first and second with <span>82.00% and 79.00% Overall ↑</span>, with DuplexOne RL exceeding published scores for GPT-Live-1 (80.10%) and Gemini 4 Live (49.30%).',
    headers: ['Model','Interrupt ↑','Backchannel ↑','Background ↑','Side talk ↑','Overall (%) ↑'],
    core:[5],
    groups:[{name:'Published results',rows:[
      ["GPT-Live-1", "—", "—", "—", "—", "80.10"],
      ["Nova Sonic", "24", "98", "98", "90", "77.50"],
      ["Doubao-Seed-Realtime-1.0", "—", "—", "—", "—", "61.30"],
      ["Gemini 4 Live", "—", "—", "—", "—", "49.30"],
      ["Qwen3.8-Omni-Flash-Realtime", "—", "—", "—", "—", "39.30"],
      ["GPT-4o Realtime", "78", "70", "4", "2", "38.50"],
      ["Seeduplex", "68.00", "97.96", "29.00", "5.00", "49.99"],
      ["Qwen-Audio-3.1-Live", "94.50", "96.94", "53.00", "53.00", "74.36"],
      ["Moshi-7B", "50", "6", "7", "19", "20.50"],
      ["Freeze-Omni", "72", "80", "25", "25", "50.50"],
      ["Realtime-Venus-Omni", "80.33", "85.03", "85.67", "64.33", "78.84"],
      ["Sage-Interaction", "83.00", "96.94", "82.00", "61.00", "80.74"],
      ["MiniCPM-o 4.5 (via Sage)", "68.17", "96.94", "63.33", "49.00", "69.36"],
      ["MiniCPM-o 4.5 (via Venus)", "60", "95", "82", "79", "79.00"],
      ["Duopra", "66.0", "96.3", "71.0", "52.0", "71.33"],
      ["MiniCPM-o 5.5 (35B-A3B, API)<sup>†</sup>", "—", "—", "—", "—", "88.30"]
    ]},{name:'Reproduced results',rows:[
      ["Moshi-7B", "55.00", "13.27", "12.00", "25.00", "26.32"],
      ["Freeze-Omni", "<u>85.50</u>", "80.61", "11.00", "26.00", "50.78"],
      ["BayLing-Duplex", "0.00", "<strong>100.00</strong>", "<strong>97.00</strong>", "<strong>95.00</strong>", "73.00"],
      ["Realtime-Venus-Omni", "62.00", "71.43", "61.00", "49.00", "60.86"],
      ["Sage-Interaction", "68.50", "91.84", "69.00", "58.00", "71.83"],
      ["Gander", "51.00", "97.96", "61.00", "63.00", "68.24"],
      ["MiniCPM-o 4.5", "81.50", "97.96", "64.00", "34.00", "69.36"],
      ["NemotronLabs VoiceChat-11B", "30.50", "96.94", "67.00", "78.00", "68.11"],
      ["AmphionLive-1.0-9B", "<strong>88.00</strong>", "<u>98.98</u>", "16.00", "2.00", "51.25"],
      ["Duopra", "80.00", "97.96", "48.00", "22.00", "61.99"],
      ["DuplexOne SFT", "70.00", "<strong>100.00</strong>", "64.00", "<u>82.00</u>", "<u>79.00</u>"],
      ["DuplexOne RL", "77.00", "<strong>100.00</strong>", "<u>70.00</u>", "81.00", "<strong>82.00</strong>"]
    ]}],
    notes:[
      'Interrupt measures how often the system responds to a directed interruption (RESPOND ↑). Backchannel, Background and Side talk measure how often it continues speaking through non-directed overlaps (RESUME ↑). False takeovers and silent stalls both count as errors.',
      'Overall is the equally weighted mean accuracy across the four conditions. All reproduced systems used identical streaming replay and Qwen3.8-27B judging.',
      '<sup>†</sup> MiniCPM-o 5.5 was a concurrent 35B-A3B MoE API release. Its weights were unavailable at evaluation time. Only the four-condition average was reported.'
    ]
  }
]

function renderBenchmark({title,description,takeaway,headers,core,groups,notes}){
  const modelColumn=headers[0]==='Paradigm'?1:0
  const layout=modelColumn?'has-paradigm':'single-col'
  const cells=(values,tag)=>values.map((value,i)=>
    '<'+tag+(core.includes(i)?' class="core-metric"':'')+'>'+value+'</'+tag+'>'
  ).join('')
  const bodies=groups.map(({name,rows})=>{
    const label=name?'<tr class="group"><th scope="rowgroup" colspan="'+headers.length+'"><span>'+name+'</span></th></tr>':''
    return '<tbody>'+label+rows.map(row=>
      '<tr'+(row[modelColumn].startsWith('DuplexOne ')?' class="ours"':'')+'>'+cells(row,'td')+'</tr>'
    ).join('')+'</tbody>'
  }).join('')
  $('#scores').innerHTML='<h3>'+title+'</h3><p>'+description+'</p><p class="takeaway">'+takeaway+'</p>'+
    '<div class="scroll" tabindex="0" role="region" aria-label="'+title+' results">'+
    '<table class="'+layout+(groups.length===1?' desktop':'')+'" aria-label="'+title+'"><thead><tr>'+
    cells(headers,'th')+'</tr></thead>'+bodies+'</table></div>'+
    notes.map(note=>'<p class="protocol">'+note+'</p>').join('')
}
const pick=tabs('#tables',benchmarks.map(b=>b.title),i=>renderBenchmark(benchmarks[i]))
$('#bench').onclick=()=>pick(0)
