import {date,money,states,src} from './lib'
async function load(url){const im=new Image();im.src=url;await im.decode();return im}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
export function jpeg(im,size=2200,q=.9){
 let r=Math.min(1,size/Math.max(im.width,im.height)),c=canvas(im.width*r,im.height*r),g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',q)
}
export async function read(file,kind){
 let out=[]
 const add=im=>out.push({kind,key:crypto.randomUUID(),data:jpeg(im)})
 if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
 const pdf=await import('pdfjs-dist')
 pdf.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',document.baseURI).href
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 for(let i=1;i<=doc.numPages;i++){
 let p=await doc.getPage(i),v=p.getViewport({scale:1}),viewport=p.getViewport({scale:2200/Math.max(v.width,v.height)}),c=canvas(viewport.width,viewport.height)
 await p.render({canvas:c,canvasContext:c.getContext('2d'),viewport}).promise;add(c);p.cleanup()
 }await doc.destroy()
 }else{const u=URL.createObjectURL(file);try{add(await load(u))}finally{URL.revokeObjectURL(u)}}
 return out
}
export async function report(v,level){
 const {jsPDF}=await import('jspdf'),doc=new jsPDF({unit:'pt',format:'a4',compress:true})
 const c=canvas(1240,1754),g=c.getContext('2d'),ink='#172f32',cream='#fff7e7',orange='#ff6935'
 let y=0,page=0
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function type(t,x,y,size,bold=false,color=ink,w=1050){g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px "DM Sans Variable",sans-serif';g.fillText(t,x,y,w)}
 function start(){
 page++;rect(0,0,1240,1754,cream);rect(0,0,1240,18,orange)
 type('L U G G A G E   /   S T O R A G E',84,97,24,true);type(date(v),946,97,26,true)
 rect(84,139,1072,2,ink);type(v.address,84,235,68,true);type(v.service||'Visit report',86,297,34)
 rect(84,347,1072,98,ink);type(states[v.status],117,410,32,true,cream)
 type(v.rating?v.rating+' / 5   '+ '★'.repeat(v.rating):'Unrated',540,410,30,true,'#ffbc65')
 if(v.price!=='')type(money(v),925,410,32,true,cream,202)
 y=529
 }
 function end(){
 rect(84,1640,1072,2,ink);type(v.id.startsWith('sample')?'SAMPLE VISIT':'VISIT REPORT',84,1697,23,true)
 type(String(page).padStart(2,'0'),1100,1697,24,true)
 if(page>1)doc.addPage()
 doc.addImage(jpeg(c,[1754,1580,1350,1100,960,800][level],[.93,.83,.72,.62,.5,.38][level]),'JPEG',0,0,595.28,841.89)
 }
 function paragraph(label,s){
 if(!s)return
 if(y>1490){end();start()}
 type(label,84,y,25,true,'#ae421c');y+=61
 g.font='36px "DM Sans Variable",sans-serif'
 function line(t){if(y>1585){end();start()}type(t,84,y,36);y+=52}
 for(let p of s.split('\n')){let t='';for(let word of p.split(/\s+/)){if(g.measureText(t+' '+word).width>1050&&t){line(t);t=''}t+=(t?' ':'')+word}line(t)}
 y+=34
 }
 start();paragraph('VISIT REVIEW',v.review);if(!v.hide)paragraph('RECEIPT DETAILS',v.receipt)
 const files=v.files.filter(f=>!f.hidden)
 for(let i=0;i<files.length;i++){
 let f=files[i],im=await load(src(f)),photo=f.kind==='Photo'
 if(y>(photo?1210:610)){end();start()}
 type(f.kind.toUpperCase()+'   /   '+(i+1),84,y,24,true,'#ae421c');y+=26
 const h=Math.min(1585-y,photo&&files[i+1]?.kind==='Photo'&&y<620?444:1100)
 rect(84,y,1072,h,'#efdfc7')
 let r=Math.min(1048/im.width,(h-24)/im.height)
 g.drawImage(im,620-im.width*r/2,y+(h-im.height*r)/2,im.width*r,im.height*r);y+=h+67
 }
 end();return new Uint8Array(doc.output('arraybuffer'))
}
export async function bundle(rows,limit,zip){
 const {zipSync}=await import('fflate')
 for(let level=0;level<6;level++){
 let docs={},name,data
 for(const v of rows){
 let base=v.address.replace(/[\\/:*?"<>|]/g,'-').slice(0,120);name=base+'.pdf';let k=2
 while(docs[name])name=base+' ('+(k++)+').pdf'
 docs[name]=await report(v,level)
 }
 data=zip?zipSync(docs):docs[name]
 if(!zip||data.length<limit*1e6)return {url:URL.createObjectURL(new Blob([data],{type:zip?'application/zip':'application/pdf'})),name:zip?'Storage reviews.zip':name,size:data.length,level}
 }
 throw Error('This set cannot fit under that limit. Choose fewer visits or raise the limit.')
}
