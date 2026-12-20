// Add only the verified Connect Well Nepal endpoint after staging acceptance.
// No submission destination can be inferred from query parameters or a draft.
const approvedEndpoints = Object.freeze([]);

export function validEndpoint(value, allowlist = approvedEndpoints) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.search ||
        u.hash || u.pathname !== '/v1/contact' || !allowlist.includes(u.href)) return null;
    return u.href;
  } catch { return null; }
}

const errorMessage = status => {
  if (status === 400) return 'Check your name, email, and role before trying again.';
  if (status === 429) return 'The inquiry limit was reached. Please wait a while before trying again.';
  if (status === 403) return 'This page cannot send inquiries right now. Please use the contact email on this page.';
  return 'We couldn’t confirm that your inquiry was saved. Your information is still here; you can try again.';
};

export async function sendInquiry(endpoint, entries, fetcher = globalThis.fetch) {
  const payload = Object.fromEntries(['first','last','email','role'].map(key =>
    [key,String(entries.get(key)||'').trim()]));
  if (Object.values(payload).some(value=>!value)) return {ok:false, message:errorMessage(400)};
  try {
    const res = await fetcher(endpoint, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload), credentials:'omit', redirect:'error',
      cache:'no-store', referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(10000),
    });
    if (res.status === 202 && (await res.json()).ok === true) return {ok:true, message:'Your inquiry was received.'};
    return {ok:false, message:errorMessage(res.status)};
  } catch {
    return {ok:false, message:errorMessage(0)};
  }
}

export function initContact(doc = globalThis.document, fetcher = globalThis.fetch, allowlist = approvedEndpoints) {
  const form=doc?.getElementById('connect-form'), fallback=doc?.getElementById('connect-fallback');
  const feedback=doc?.getElementById('connect-feedback');
  const endpoint=validEndpoint(doc?.querySelector('meta[name="cwn-contact-endpoint"]')?.content, allowlist);
  const fieldset=form?.querySelector('fieldset'), btn=form?.querySelector('button');
  if(!endpoint || !form || !fallback || !feedback || !fieldset || !btn) return false;
  let pending=false;
  const status=(state,message)=>{
    feedback.dataset.state=state;
    feedback.textContent=message;
  };
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(pending || !form.reportValidity()) return;
    const entries=new FormData(form);
    pending=true;
    fieldset.disabled=true;
    form.setAttribute('aria-busy','true');
    btn.textContent='Sending…';
    status('pending','Sending your inquiry…');
    try {
      const result=await sendInquiry(endpoint,entries,fetcher);
      if(result.ok) form.reset();
      status(result.ok?'success':'error',result.message);
    } finally {
      pending=false;
      fieldset.disabled=false;
      form.removeAttribute('aria-busy');
      btn.textContent='Send inquiry';
    }
  });
  fieldset.disabled=false;
  form.hidden=false;
  fallback.hidden=true;
  return true;
}

if(typeof document!=='undefined') initContact();
