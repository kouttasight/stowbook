export const states=['Completed','Unsuccessful','Not found'],src=f=>f.data
export const money=v=>v.price!==''?'£'+Number(v.price).toFixed(2):'—'
export const date=v=>new Date(v.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
export const blank=()=>({id:crypto.randomUUID(),address:'',service:'',date:new Date().toLocaleDateString('sv-SE'),status:0,rating:0,price:'',receipt:'',drop:'',collect:'',review:'',files:[],variant:0,hide:false})
export function local(v){return new Promise((ok,fail)=>{
let req=indexedDB.open('stowbook',1);req.onupgradeneeded=()=>req.result.createObjectStore('visits',{keyPath:'id'});req.onerror=()=>fail(req.error)
req.onsuccess=()=>{let tx=req.result.transaction('visits','readwrite'),s=tx.objectStore('visits'),op=!v?s.getAll():v.remove?s.delete(v.id):s.put(v)
tx.oncomplete=()=>{ok(op.result);req.result.close()};tx.onabort=()=>fail(tx.error)}})}
export async function save(v){await local(v);return v}
export function shared(a,b){
const words=s=>s.toLowerCase().replace(/[^a-z0-9£’']+/g,' ').trim().split(' ')
let x=words(a),y=' '+words(b).join(' ')+' ',out=[]
for(let j=0;j<=x.length-4;j++){let p=x.slice(j,j+4).join(' ');if(y.includes(' '+p+' ')){while(j+4<x.length&&y.includes(' '+p+' '+x[j+4]+' ')){p+=' '+x[j+4];j++}out.push(p);j+=3}}
return out}
export function draft(v,list){
let a=v.address.split(',')[0],s=v.service||'luggage storage'
let opts=[
['I used '+s+' at '+a+'.','I took my luggage to '+a+'.','I dropped my bags off at '+a+'.','I went to '+a+' to store my luggage.'],
['I couldn’t leave my luggage at '+a+'.','My visit to '+a+' ended without a drop-off.','I went to '+a+' but couldn’t store my bags there.','I left '+a+' with my luggage still with me.'],
['I couldn’t find the storage point at '+a+'.','I looked for the drop-off point at '+a+' without success.','I went to '+a+' but couldn’t locate the storage service.','I wasn’t able to find where to leave my bags at '+a+'.']][v.status]
function sentences(t,i){return t.split(/[\n;]+/).filter(x=>x.trim()).map(x=>{x=x.trim().replace(/^[-•]\s*/,'')
for(let [r,p,q] of [[/^easy to find$/i,'I found the place easily','I had no trouble finding the shop'],[/^friendly staff$/i,'The staff were friendly','I got a friendly welcome'],[/^scanned (my |the )?qr( code)?$/i,'They scanned my QR code','The staff scanned the QR code I showed them'],[/^no queue$/i,'I didn’t have to queue','There was no queue'],[/^closed$/i,'The place was closed when I arrived'],[/^got /i,'I got '],[/^waited /i,'I waited '],[/^staff /i,'The staff '],[/^asked me /i,'They asked me '],[/^gave me /i,'They gave me ']])x=x.replace(r,i%2&&q?q:p)
return x[0].toUpperCase()+x.slice(1)+(/[.?!]$/.test(x)?'':'.')}).join(' ')}
function score(t){return list.filter(x=>x.id!==v.id).reduce((n,x)=>n+shared(t,x.review).length,0)}
return opts.map((_,k)=>{let i=(k+v.variant)%4,c=sentences(v.collect,i);return [opts[i],sentences(v.drop,i),c&&['When I went back to collect my luggage, ','At collection, ','On my return, ','When I came back for my bags, '][i]+(/^(I\b|I’)/.test(c)?c:c[0].toLowerCase()+c.slice(1))].filter(Boolean).join(' ')}).sort((a,b)=>score(a)-score(b))[0]
}
export const samples=[
['18 Camden High Street','Bounce',0,5,'5.90','The shop was right by the bus stop. They scanned my QR code and handed me a numbered tag.','I showed the tag and had my bag back in a minute.'],
['42 Great Russell Street','Radical Storage',0,4,'6.50','I walked past the entrance once before spotting the sign in the window.','The assistant checked my ticket and brought my case straight out.'],
['7 York Road','Stasher',1,2,'','The shutters were down even though I arrived within my booking time.',''],
['25 Endell Street','LuggageHero',0,5,'4.75','The person at the desk explained the hourly rate before taking my suitcase.','I paid for the time I’d used and got a receipt.'],
['11 Mercer Walk','Bounce',2,0,'','I followed the map pin to a block of flats. I couldn’t see any storage signs.',''],
['56 Strand','Stasher',0,4,'6.00','There was a short queue at the till. The assistant checked my booking email.','I handed over the ticket and collected my bag.']
].map(([address,service,status,rating,price,drop,collect],i)=>({address,service,status,rating,price,drop,collect,date:'2026-12-'+(15-i),review:[drop,collect].join(' ').trim(),id:'sample'+i,variant:i,receipt:'',files:[],hide:false}))
