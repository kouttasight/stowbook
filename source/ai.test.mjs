import assert from 'node:assert/strict'
import {writeReview,prompt,clean} from './ai.js'
let v={address:'Hidden Place',status:0,drop:'Scanned QR, ticket B038. me@example.org +44 1234 567890',collect:'Fast return',price:'4.50',rating:5,variant:1,receipt:'never-share',files:[{data:'PRIVATE'}]}
for(let [i,outcome] of ['Completed','Unsuccessful','Not found'].entries()){
 const data=prompt({...v,status:i})[1].content
 assert.equal(JSON.parse(data).outcome,outcome)
 assert.doesNotMatch(data,/Hidden Place|example|1234|B038|never-share|PRIVATE/)
}
let logged=false,count=0
const fake={auth:{isSignedIn:()=>logged,signIn:async()=>{logged=true}},ai:{chat:async(m,t,o)=>{assert(logged);count++;assert.equal(t,false);return {message:{content:'They scanned my QR code.'}}}}}
assert.equal(await writeReview(v,fake),'They scanned my QR code.')
assert.equal(count,1)
await assert.rejects(writeReview({...v,drop:'',collect:''},fake))
assert.equal(count,1)
fake.ai.chat=async()=>({message:{content:'Call 07123456789.'}})
await assert.rejects(writeReview(v,fake))
fake.ai.chat=async()=>{throw Error('quota')}
await assert.rejects(writeReview(v,fake),/allowance/)
logged=false;fake.auth.signIn=async()=>{throw Error('blocked')}
await assert.rejects(writeReview(v,fake),/pop-ups/)
console.log('AI request, outcomes, privacy, sign-in, quota and empty note checks passed')
