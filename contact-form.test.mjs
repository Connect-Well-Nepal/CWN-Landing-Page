import test from 'node:test';
import assert from 'node:assert/strict';
import {validEndpoint,sendInquiry,initContact} from './contact-form.mjs';

const url='https://contact.example.test/v1/contact';
const values=new Map([['first',' सीता '],['last','शर्मा'],['email',' test@example.test '],['role','Parent or caregiver'],['medical','test-not-sent']]);
test('unconfigured, mistyped, insecure, or otherwise unapproved destinations fail closed',()=>{
  assert.equal(validEndpoint(url),null);
  assert.equal(validEndpoint(url,[url]),url);
  for(const value of ['',url+'?x=1',url+'#next',url+'/',url.replace('https','http'),url.replace('contact.example.test','contact.example.invalid')])
    assert.equal(validEndpoint(value,[url]),null);
});
test('only HTTP 202 with explicit acceptance confirms; send only the four fields',async()=>{
  const result=await sendInquiry(url,values,async(endpoint,opts)=>{
    assert.equal(endpoint,url);
    assert.equal(opts.redirect,'error');
    assert.equal(opts.credentials,'omit');
    assert.deepEqual(JSON.parse(opts.body),{first:'सीता',last:'शर्मा',email:'test@example.test',role:'Parent or caregiver'});
    return Response.json({ok:true},{status:202});
  });
  assert.equal(result.ok,true);
  for(const response of [Response.json({ok:true}),Response.json({ok:false},{status:202}),new Response('not json',{status:202})])
    assert.equal((await sendInquiry(url,values,async()=>response)).ok,false);
  assert.equal((await sendInquiry(url,values,async()=>{throw Error('Network');})).ok,false);
  assert.match((await sendInquiry(url,values,async()=>Response.json({}, {status:429}))).message,/limit/);
});
test('form stays hidden if unconfigured; lock concurrent submits and preserve values on failure',async()=>{
  let handler, reset=0, fetches=0, next;
  const fieldset={disabled:true}, button={textContent:'Send inquiry'}, feedback={dataset:{}}, fallback={hidden:false};
  const form={hidden:true, reportValidity:()=>true, reset:()=>{reset++;},setAttribute:()=>{},removeAttribute:()=>{},
    querySelector:s=>s==='fieldset'?fieldset:button, addEventListener:(_s,cb)=>{handler=cb;}};
  const doc={getElementById:id=>({'connect-form':form,'connect-fallback':fallback,'connect-feedback':feedback}[id]),
    querySelector:()=>({content:url})};
  assert.equal(initContact(doc),false);
  assert.equal(form.hidden,true);
  const original=globalThis.FormData;
  globalThis.FormData=function(){return values;};
  try {
    const fetcher=()=>{fetches++; return new Promise(resolve=>{next=resolve;});};
    assert.equal(initContact(doc,fetcher,[url]),true);
    assert.equal(fallback.hidden,true);
    const evt={preventDefault:()=>{}};
    const first=handler(evt);
    await handler(evt);
    assert.equal(fieldset.disabled,true);
    assert.equal(fetches,1);
    next(Response.json({}, {status:503})); await first;
    assert.equal(reset,0);
    assert.equal(fieldset.disabled,false);
    assert.equal(feedback.dataset.state,'error');
    const retry=handler(evt);
    next(Response.json({ok:true},{status:202})); await retry;
    assert.equal(reset,1);
    assert.equal(feedback.dataset.state,'success');
    assert.equal(button.textContent,'Send inquiry');
  } finally { globalThis.FormData=original; }
});
