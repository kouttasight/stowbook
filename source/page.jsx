'use client'
import {useState as state,useEffect,useRef} from 'react'
import {loadAI,writeReview,hasNotes} from "./ai"
import {Sparkles,BookOpen,Columns2,Download,Plus,Search,SlidersHorizontal,Star,Ellipsis,FileText,X,Upload,Trash2,RefreshCw,MapPinOff,CircleCheck,CircleX,ChevronDown} from 'lucide-react'
import {blank,states,money,date,draft,samples,shared,src,local,save} from './lib'
import {read,bundle,jpeg} from './files'
function Shop({v}){
 const pic=v.files.find(f=>!f.hidden&&f.kind==='Photo')
 if(pic)return <img className="thumb" src={src(pic)} alt=""/>
 let n=v.id.startsWith('sample')?+v.id.slice(-1):v.address.length%6
 let color=['#176454','#953129','#22435f','#d27832','#547078','#49382b'][n]
 return <svg viewBox="0 0 72 58" className="thumb" aria-hidden><rect width="72" height="58" fill={['#ecd2ab','#d4a282','#d0cad1','#eed6b0','#cbc5ad','#ceb8ab'][n]}/>{[6,32,58].map(x=><rect key={x} x={x} width="10" height="15" fill="#46454a" stroke="white" strokeWidth="2"/>)}<rect y="11" width="72" height="44" fill={color}/><rect x="5" y="24" width="62" height="28" fill="#253338"/><path stroke="#ffdfa6" strokeWidth="2" d="M9 33h17m18 0h19M9 39h17m18 0h19"/><path stroke={color} strokeWidth="4" d="M29 23v32m13-32v32M6 47h22m15 0h24"/><path stroke="white" strokeWidth="2" d="M20 17h32"/>{Array.from({length:10},(_,i)=><path key={i} fill={i%2&&n!==2?'#fff2d8':color} d={'M'+i*7.2+' 21h7.3v6q-3.6 5-7.3 0Z'}/>)}<path stroke="#bdb2a0" strokeWidth="4" d="M0 56H72"/></svg>
}
function Rating({v,set}){return !set&&!v.rating?<span>—</span>:<span className="stars" aria-label={v.rating+' out of 5'}>{[1,2,3,4,5].map(i=>{let star=<Star key={i} size={set?26:16} fill={i<=v.rating?'#f6a326':'#deded8'} stroke="none"/>;return set?<button type="button" aria-label={i+' stars'} key={i} onClick={()=>set({rating:i===v.rating?0:i})}>{star}</button>:star})}</span>}
function Status({v}){const Icon=[CircleCheck,CircleX,MapPinOff][v.status];return <span className={'status s'+v.status}><Icon size={15}/>{states[v.status]}</span>}
function Modal({title,close,children}){let ref=useRef()
 useEffect(()=>{let d=ref.current;d.showModal();return ()=>d.close()},[])
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();close()}}><div className="head"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</dialog>}
function Redact({f,done}){
 const ref=useRef(),im=useRef(),start=useRef(),[boxes,set]=state([])
 function draw(b=[]){let c=ref.current,g=c.getContext('2d');g.drawImage(im.current,0,0);g.fillStyle='#161617';[...boxes,...b].forEach(a=>g.fillRect(...a))}
 function box(e){let c=ref.current,r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;return start.current?[...start.current,x-start.current[0],y-start.current[1]]:[x,y]}
 return <Modal title="Hide personal details" close={()=>done()}><section>Drag over anything private. Saving the visit permanently replaces this copy with the covered image.
 <img hidden ref={im} src={src(f)} onLoad={()=>{let c=ref.current;c.width=im.current.naturalWidth;c.height=im.current.naturalHeight;draw()}}/>
 <canvas ref={ref} onPointerDown={e=>{e.target.setPointerCapture(e.pointerId);start.current=box(e)}} onPointerMove={e=>start.current&&draw([box(e)])} onPointerUp={e=>{if(start.current){let b=box(e);draw([b]);set([...boxes,b]);start.current=null}}}/>
 <div className="row"><button className="outline" onClick={()=>{set([]);let c=ref.current;c.getContext('2d').drawImage(im.current,0,0)}}>Reset</button><button className="primary" disabled={!boxes.length} onClick={()=>done({...f,key:crypto.randomUUID(),data:jpeg(ref.current)})}>Apply covers</button></div></section></Modal>}
export default function Page(){
 const [auto,A]=state(false),[ready,B]=state(false),[undo,H]=state(null),[tip,J]=state('')
 const client=useRef(null)
 function enableAI(on){
  A(on);error('');localStorage.stowbookAI=on?'yes':'no'
  if(on)loadAI().then(c=>{client.current=c;B(true)}).catch(e=>{A(false);localStorage.stowbookAI='no';error(e.message)})
 }
 const [device,D]=state(false),[all,update]=state([]),[demo,show]=state(false),[examples,change]=state(samples),[busy,wait]=state('Loading visits…'),[err,error]=state(''),[tab,T]=state(0),[q,Q]=state(''),[service,S]=state(''),[order,O]=state('Newest first'),[ids,select]=state([]),[modal,M]=state(''),[v,V]=state(null),[kind,K]=state('Photo'),[idx,I]=state(-1),[limit,L]=state('7'),[result,R]=state(null),[menu,U]=state(''),[filter,F]=state(false)
 async function run(label,fn){wait(label);error('');try{await fn()}catch(e){error(e.message||'Something went wrong. Please try again.')}finally{wait('')}}
 useEffect(()=>{run('Loading visits…',async()=>{D(true);let rows=await local();update(rows);show(!rows.length&&localStorage.noDemo!=='1')})},[])
 const list=demo?examples:all,rows=list.filter(x=>(!tab||x.status===tab-1)&&(!service||service===x.service)&&(x.address+' '+x.service).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>order==='Address A–Z'?a.address.localeCompare(b.address):order==='Highest rating'?b.rating-a.rating:(order==='Newest first'?-1:1)*a.date.localeCompare(b.date))
 const chosen=list.filter(x=>ids.includes(x.id))
 function reset(){T(0);Q('');S('');select([]);F(false);U('')}
 function close(){if(busy)return;M('');V(null);error('');if(result)URL.revokeObjectURL(result.url);R(null)}
 function edit(x){U('');V({...x});M('edit');error('');H(null);J('');if(localStorage.stowbookAI==='yes')enableAI(true)}
 function set(p){V(prev=>({...prev,...p}))}
 const sample=v?.id.startsWith('sample')
 async function compose(){
  const x={...v,variant:v.variant+1}
  const review=await writeReview(x,client.current)
  const overlap=(sample?examples:all).filter(a=>a.id!==v.id).some(a=>shared(a.review,review).length)
  H(v.review);set({variant:x.variant,review})
  J(overlap?'Some wording matches another visit. Check Compare before exporting.':'AI draft ready. Check the facts and personal details before exporting.')
  return {...x,review}
 }
 const needsAI=!!(v&&auto&&hasNotes(v)&&!v.review.trim())
 function persist(remove=false){run(remove?'Removing…':needsAI?'Writing with AI and saving…':'Saving…',async()=>{
 let next=!remove&&needsAI?await compose():{...v,review:v.review.trim()||draft(v,sample?examples:all)}
 if(!sample){next=await save(remove?{id:v.id,remove:true}:next,device);show(false);localStorage.noDemo='1'}
 const rest=(sample?examples:all).filter(x=>x.id!==v.id)
 ;(sample?change:update)(remove?rest:[next,...rest]);reset();close()
 })}
 function open(type,x){U('');error('');if(x)select([x.id]);else if(!ids.length)select(rows.map(r=>r.id));M(type)}
 function prepare(zip){run('Preparing '+(zip?'ZIP…':'PDF…'),async()=>R(await bundle(chosen,+limit,zip)))}
 function generate(){H(v.review);J('Offline draft created from your notes.');error('');let x={...v,variant:v.variant+1};set({variant:x.variant,review:draft(x,sample?examples:all)})}
 const tools=<>{busy&&<p role="status">{busy}</p>}{err&&<p className="bad" role="alert">{err}</p>}</>
 function picker(){return <div className="picker">{list.map(x=><label key={x.id}><input type="checkbox" checked={ids.includes(x.id)} onChange={()=>toggle(x.id)}/>{x.address} · {date(x)}</label>)}</div>}
 function toggle(id){select(ids.includes(id)?ids.filter(i=>i!==id):[...ids,id])}
 return <div onClick={()=>U('')}>
 <header><div className="wrap bar"><strong><img src="./favicon.svg" alt=""/>Stowbook</strong><nav><button className="active" onClick={reset}><BookOpen/>Visit log</button><button onClick={()=>open('Compare visits')}><Columns2/>Compare</button><button onClick={()=>open('Export visits')}><Download/>Export</button></nav><span className="avatar"><BookOpen size={18}/></span></div></header>
 <main className="wrap">
 <div className="hero"><h1>Visit log</h1><p>Manage your luggage storage reviews and evidence.</p><button disabled={!!busy} className="primary" onClick={()=>edit(blank())}><Plus/>Add visit</button></div>
 {!modal&&tools}
 <div className="actions"><div className="tabs">{['All visits',...states].map((t,i)=><button key={t} className={i===tab?'selected':''} onClick={()=>{T(i);select([])}}>{t}<b>{i?list.filter(x=>x.status===i-1).length:list.length}</b></button>)}</div>
 <div className="row"><label className="search"><Search/><input type="search" placeholder="Search visits…" value={q} onChange={e=>Q(e.target.value)}/></label><button className={'outline '+(filter||service?'on':'')} onClick={()=>F(!filter)}><SlidersHorizontal/>Filter</button></div></div>
 {filter&&<div className="row filters"><label>Platform<select value={service} onChange={e=>S(e.target.value)}><option value="">All platforms</option>{[...new Set(list.map(x=>x.service))].filter(Boolean).map(x=><option key={x}>{x}</option>)}</select></label><label>Sort by<select value={order} onChange={e=>O(e.target.value)}>{['Newest first','Oldest first','Address A–Z','Highest rating'].map(x=><option key={x}>{x}</option>)}</select></label></div>}
 {ids.length>0&&<div className="row selectedbar">{ids.length} selected<button onClick={()=>open('Compare visits')}>Compare</button><button onClick={()=>open('Export visits')}>Export</button><button onClick={()=>select([])}>Clear</button></div>}
 <div className="table">
 <div className="tr th"><input type="checkbox" aria-label="Select all visible" checked={!!rows.length&&rows.every(x=>ids.includes(x.id))} onChange={e=>select(e.target.checked?rows.map(x=>x.id):[])}/><span>Address {demo&&<small>Samples</small>}</span><span>Platform</span><button onClick={()=>O(order==='Newest first'?'Oldest first':'Newest first')}>Visit date <ChevronDown size={15}/></button><span>Status</span><span>Rating</span><span>Price</span><span/></div>
 {rows.map(x=><div key={x.id} className="tr entry" onClick={()=>edit(x)}><input aria-label={'Select '+x.address} type="checkbox" checked={ids.includes(x.id)} onClick={e=>e.stopPropagation()} onChange={()=>toggle(x.id)}/><button className="address"><Shop v={x}/><span>{x.address}<em>{x.service} · {date(x)}</em></span></button><span>{x.service||'—'}</span><span>{date(x)}</span><Status v={x}/><Rating v={x}/><span>{money(x)}</span>
 <div className="icons" onClick={e=>e.stopPropagation()}><button title="Export PDF" aria-label={'Export '+x.address} onClick={()=>open('Export visits',x)}><FileText/></button><button aria-label={'Options for '+x.address} onClick={()=>U(menu===x.id?'':x.id)}><Ellipsis/></button>{menu===x.id&&<div className="menu"><button onClick={()=>edit(x)}>Edit visit</button><button onClick={()=>open('Export visits',x)}>Export PDF</button><button onClick={()=>{U('');V(x);M('Remove visit')}}>Remove visit</button></div>}</div></div>)}
 {!rows.length&&!busy&&<section className="empty">{list.length?'No matching visits.':'No visits yet. Add your first address to get started.'}</section>}
 </div>
 {demo&&<div className="demo">Sample visits · Changes to examples last until refresh.<button onClick={()=>{show(false);localStorage.noDemo='1';reset()}}>Hide samples</button></div>}
 {device&&<p className="demo">Records are stored in this browser only. Export before clearing site data.</p>}
 </main>
 {modal==='edit'&&<Modal title={sample?'Edit sample visit':all.some(x=>x.id===v.id)?'Edit visit':'Add visit'} close={close}><form onSubmit={e=>{e.preventDefault();persist()}}>
 <fieldset disabled={!!busy}><section className="grid">
 <label className="wide">Address<input required pattern=".*\S.*" value={v.address} placeholder="Street and postcode" onChange={e=>set({address:e.target.value})}/></label>
 <label>Platform<input list="services" placeholder="Choose or type" value={v.service} onChange={e=>set({service:e.target.value})}/><datalist id="services">{['Bounce','Radical Storage','Stasher','LuggageHero'].map(x=><option key={x}>{x}</option>)}</datalist></label>
 <label>Visit date<input required type="date" value={v.date} onChange={e=>set({date:e.target.value})}/></label>
 <label>Outcome<select value={v.status} onChange={e=>set({status:+e.target.value})}>{states.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 <div>Rating<Rating v={v} set={set}/></div>
 <label>Price (£)<input type="number" min="0" step=".01" placeholder="Optional" value={v.price} onChange={e=>set({price:e.target.value})}/></label>
 <label>Receipt details<input value={v.receipt} placeholder="Reference or payment notes" onChange={e=>set({receipt:e.target.value})}/></label>
 {v.receipt&&<label className="wide row"><input type="checkbox" checked={v.hide} onChange={()=>set({hide:!v.hide})}/>Hide receipt text in PDF</label>}
 <label className="wide">Drop-off or attempted visit<textarea placeholder="What happened when you arrived?" value={v.drop} onChange={e=>set({drop:e.target.value})}/></label>
 <label className="wide">Collection<textarea placeholder="How did you get your luggage back?" value={v.collect} onChange={e=>set({collect:e.target.value})}/></label>
 </section>
 <section><h3>Evidence</h3><p>Choose a category, then add images or PDFs. Each PDF page becomes an image. Cover private details before saving.</p>
 <div className="row"><select aria-label="Evidence type" value={kind} onChange={e=>K(e.target.value)}>{['Photo','Booking','Receipt','Ticket'].map(x=><option key={x}>{x}</option>)}</select>
 <label className="outline upload"><Upload/>Add files<input type="file" multiple accept="image/*,application/pdf" onChange={e=>{let files=[...e.target.files];e.target.value='';run('Reading files…',async()=>{let next=[];for(let file of files)next.push(...await read(file,kind));set({files:v.files.concat(next)})})}}/></label></div>
 {v.files.map((f,i)=><div className="file row" key={f.key}><button type="button" onClick={()=>I(i)}><img src={src(f)} alt={f.kind}/></button><div>{f.kind}<button type="button" onClick={()=>I(i)}>View & cover</button></div><label className="row"><input type="checkbox" checked={!f.hidden} onChange={()=>set({files:v.files.map(a=>a===f?{...a,hidden:!a.hidden}:a)})}/>In PDF</label><button type="button" aria-label="Remove file" onClick={()=>set({files:v.files.filter(a=>a!==f)})}><Trash2/></button></div>)}
 </section>
 <section className="writer">
 <div className="writerhead"><h3>Review</h3><label className="row"><input type="checkbox" checked={auto} onChange={e=>enableAI(e.target.checked)}/>AI writer</label></div>
 <div className="aibox">
 <strong><Sparkles size={19}/>{auto?'Automatic drafting is on':'Turn short notes into a review'}</strong>
 <p>With AI on, saving a blank review sends your drop-off and collection notes, outcome, rating and price to Puter AI. Remove private details from notes first. Attachments and receipt fields stay local.</p>
 <p>Puter sign-in is required. Usage may cost money. This setting is remembered in this browser.</p>
 {auto&&<button className="primary" type="button" disabled={!ready||!hasNotes(v)} onClick={()=>run('Writing your review…',compose)}><Sparkles/>{!ready?'Connecting…':v.review?'Rewrite with AI':'Write with AI'}</button>}
 {auto&&!hasNotes(v)&&<p>Add notes above to start. Without notes, saving uses an offline draft.</p>}
 </div>
 <div className="row"><button type="button" className="outline" disabled={!v.address.trim()} onClick={generate}><RefreshCw/>Offline draft</button>
 {undo!==null&&<button type="button" onClick={()=>{set({review:undo});H(null);J('');error('')}}>Undo draft</button>}</div>
 {tip&&<p role="status">{tip}</p>}
 <textarea aria-label="Review text" className="review" placeholder={auto?'Leave blank to draft with AI on save.':'Write a review or leave blank for an offline draft.'} value={v.review} onChange={e=>{set({review:e.target.value});J('')}}/>
 <p>Saving keeps any text already in the box. After changing your notes, rewrite the review to include the changes.</p>
 </section></fieldset>
 <footer>{tools}<button type="button" onClick={close}>Cancel</button><button className="primary" disabled={!!busy||(needsAI&&!ready)}>{needsAI?"Draft & save":"Save visit"}</button></footer></form></Modal>}
 {idx>=0&&<Redact f={v.files[idx]} done={f=>{if(f)set({files:v.files.map((x,i)=>idx===i?f:x)});I(-1)}}/>}
 {modal==='Remove visit'&&<Modal title={modal} close={close}><section>Remove {v.address} and its evidence permanently?</section><footer>{tools}<button onClick={close}>Cancel</button><button className="primary" disabled={!!busy} onClick={()=>persist(true)}>Remove</button></footer></Modal>}
 {modal==='Compare visits'&&<Modal title={modal} close={close}><section>{picker()}{chosen.length<2?<p>Select at least two visits to check for repeated phrases.</p>:<div className="compare">{chosen.map(x=>{let matches=[...new Set(chosen.filter(a=>a!==x).flatMap(a=>shared(a.review,x.review)))];return <article key={x.id}><h3>{x.address}</h3><Status v={x}/><p>{x.service} · {money(x)} · {x.rating||'–'}/5</p>{x.review}<p className={matches.length?'bad':''}>{matches.length?'Repeated wording — '+matches.join(' / '):'No shared phrases of four words or more.'}</p><button className="outline" onClick={()=>edit(x)}>Edit review</button></article>})}</div>}</section></Modal>}
 {modal==='Export visits'&&<Modal title={modal} close={close}><section>{result?<><h3>{result.name}</h3><p>{(result.size/1e6).toFixed(3)} MB {result.level>0?'· Reduced image quality':''}</p><a className="primary" download={result.name} href={result.url}><Download/>Download {result.name.endsWith('.pdf')?'PDF':'ZIP'}</a></>:<fieldset disabled={!!busy}>{picker()}<p>{chosen.length} selected · Only the review, visit details and included evidence appear in each report. Check personal details first.</p><label>ZIP size limit (MB)<input type="number" min=".01" step=".01" value={limit} onChange={e=>L(e.target.value)}/></label><div className="row export"><button disabled={chosen.length!==1} className="outline" onClick={()=>prepare(false)}>Create PDF</button><button disabled={!chosen.length||!(+limit>0)} className="primary" onClick={()=>prepare(true)}>Create ZIP</button></div><p>Select one visit for a single PDF.</p></fieldset>}{tools}</section></Modal>}
 </div>
}
