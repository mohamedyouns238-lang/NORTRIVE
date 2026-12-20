import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,GoogleAuthProvider,GithubAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getDatabase,get,set,ref,serverTimestamp,onValue,push,update} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
const app=initializeApp({...{apiKey:"AIzaSyBEEOChSWK5OvDjuV6h97ZclIUliqEYub8",authDomain:"nortrive-ab010.firebaseapp.com",projectId:"nortrive-ab010",storageBucket:"nortrive-ab010.firebasestorage.app",messagingSenderId:"337127050732",appId:"1:337127050732:web:ba06d669193b2d0e2944c9"},databaseURL:"https://nortrive-ab010-default-rtdb.europe-west1.firebasedatabase.app"});
const auth=getAuth(app),db=getDatabase(app),path=x=>ref(db,x);
const kind=document.body.dataset.page,login=kind==='login',partner=kind==='partnerships';
const panel=document.querySelector('#panel'),msg=document.querySelector('#msg');
const notice=x=>msg.textContent=x;
const el=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
const errors={'auth/popup-blocked':'Allow pop-ups for this site or continue with email.','auth/account-exists-with-different-credential':'Sign in using your original login method for this email.','auth/operation-not-allowed':'This option is unavailable. Continue with email.','auth/invalid-credential':'Check your email and password.','auth/email-already-in-use':'Try signing in or resetting your password.','auth/too-many-requests':'Too many attempts. Please try again later.','auth/popup-closed-by-user':'Sign-in was cancelled.','auth/weak-password':'Choose a stronger password.','auth/network-request-failed':'Please check your connection.'};
async function run(button,fn){
 button.disabled=true;notice('Working…');
 try{await fn();if(msg.textContent==='Working…')notice('')}
 catch(e){notice(rtl?(arMessages[e.code]||'تعذّر إتمام الخطوة. حاول مجددًا.'):(errors[e.code]||'Could not complete this step. Check your connection and try again.'))}
 finally{button.disabled=false}
}
function action(parent,label,fn){
 const b=el(parent,'button',label);b.type='button';b.onclick=()=>run(b,fn);return b
}
const arMessages={
 'auth/invalid-credential':'راجع البريد وكلمة المرور.',
 'auth/email-already-in-use':'البريد مستخدم بالفعل. سجّل الدخول أو استرجع كلمة المرور.',
 'auth/too-many-requests':'محاولات كثيرة. حاول لاحقًا.',
 'auth/popup-closed-by-user':'أُغلقت نافذة تسجيل الدخول.',
 'auth/popup-blocked':'اسمح بالنوافذ المنبثقة أو تابع بالبريد.',
 'auth/account-exists-with-different-credential':'استخدم طريقة الدخول الأصلية المرتبطة بهذا البريد.',
 'auth/weak-password':'اختر كلمة مرور أقوى.',
 'auth/network-request-failed':'تحقق من اتصالك بالإنترنت.'
}
const providerOptions=[
 ['google','Google',()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p}],
 ['github','GitHub',()=>{const p=new GithubAuthProvider();p.addScope('user:email');return p}]
]
function account(){
 const shell=el(panel,'div');shell.className='access-options';shell.dir=rtl?'rtl':'ltr';shell.lang=rtl?'ar':'en'
 const title=el(shell,'h2',tr('Sign in or create an account','الدخول أو إنشاء حساب'))
 if(login&&location.search.includes('service='))el(shell,'p',tr('Continue to write your message.','تابع لكتابة رسالتك.'))
 const options=el(shell,'div');options.className='methods'
 const mailIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/></svg>'
 function method(key,label,fn){
 const b=action(options,'',fn);b.className='auth-method '+key
 if(key==='email')b.innerHTML=mailIcon
 else {const logo=el(b,'img');logo.alt='';logo.width=21;logo.height=21;logo.referrerPolicy='no-referrer';logo.onerror=()=>logo.remove();logo.src='https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/'+key+'.svg'}
 el(b,'span',label);return b
 }
 for(const [key,name,provider] of providerOptions){
 if(!activeMethods.includes(key))continue
 method(key,tr('Continue with ','المتابعة باستخدام ')+name,async()=>{
 for(const b of options.querySelectorAll('button'))b.disabled=true
 try{await signInWithPopup(auth,provider())}
 finally{for(const b of options.querySelectorAll('button'))b.disabled=false}
 })
 }
 const emailButton=method('email',tr('Continue with email','المتابعة بالبريد الإلكتروني'),()=>show(false))
 const signup=el(shell,'div');signup.className='signup'
 el(signup,'span',tr('New here?','أول مرة هنا؟'))
 const create=el(signup,'button',tr('Create account','إنشاء حساب'));create.type='button';create.onclick=()=>show(true)
 const form=el(shell,'form');form.hidden=true
 const email=field(form,tr('Email','البريد الإلكتروني'),'input',320);email.type='email';email.autocomplete='email';email.dir='ltr'
 const pass=field(form,tr('Password','كلمة المرور'),'input',4096);pass.type='password';pass.dir='ltr'
 const hint=el(form,'small',tr('Choose at least 8 characters.','استخدم ٨ أحرف على الأقل.'))
 const submit=el(form,'button');submit.type='submit'
 const reset=action(form,tr('Forgot password?','نسيت كلمة المرور؟'),async()=>{
 if(!email.reportValidity())return
 await sendPasswordResetEmail(auth,email.value.trim());notice(tr('Check your inbox for a reset link if you have an account.','لو عندك حساب راجع بريدك لرابط إعادة التعيين.'))
 })
 reset.className='reset'
 const toggle=el(form,'button');toggle.type='button';toggle.className='reset'
 const back=el(form,'button',tr('Back to sign-in options','جميع خيارات الدخول'));back.type='button';back.className='reset'
 let creating=false
 function show(mode){
 creating=mode;options.hidden=signup.hidden=true;form.hidden=false;notice('')
 title.textContent=submit.textContent=mode?tr('Create account','إنشاء حساب'):tr('Sign in','تسجيل الدخول')
 toggle.textContent=mode?tr('Already registered? Sign in','عندك حساب؟ سجّل الدخول'):tr('Create account','إنشاء حساب')
 hint.hidden=!mode;reset.hidden=mode;pass.value='';pass.autocomplete=mode?'new-password':'current-password';pass.minLength=mode?8:1
 ;(email.value?pass:email).focus()
 }
 toggle.onclick=()=>show(!creating)
 back.onclick=()=>{form.hidden=true;options.hidden=signup.hidden=false;pass.value='';notice('');title.textContent=tr('Sign in or create an account','الدخول أو إنشاء حساب');emailButton.focus()}
 form.onsubmit=e=>{
 e.preventDefault();if(submit.disabled)return
 run(submit,async()=>{
 if(!creating)return signInWithEmailAndPassword(auth,email.value.trim(),pass.value)
 const {user}=await createUserWithEmailAndPassword(auth,email.value.trim(),pass.value)
 try{await sendEmailVerification(user);notice(tr('Check your inbox to verify your email. Then refresh this page.','افتح رسالة تأكيد البريد ثم حدّث الصفحة.'))}
 catch{notice(tr('Account created. Request a new verification email.','تم إنشاء الحساب. اطلب رسالة تأكيد جديدة.'))}
 })
 }
}
function application(user){
 const form=document.querySelector('#apply').content.cloneNode(true).querySelector('form');
 panel.append(form);
 const fields=form.elements;fields.email.value=user.email;
 form.onsubmit=e=>{
 e.preventDefault();run(form.querySelector('button'),async()=>{
 const data={name:fields.fullname.value.trim(),email:user.email,area:partner?'Collaboration':fields.area.value,note:fields.note.value.trim(),created:serverTimestamp(),status:'Pending'};
 if(!data.name||!data.note)return notice('Please complete the required fields.');
 if(!partner){
 const file=fields.cv.files[0];
 if(!file||file.size>2097152||await file.slice(0,5).text()!=='%PDF-')return notice('Choose a PDF up to 2 MB.');
 data.cv=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})
 }
 await set(path('applications/'+user.uid+'/'+kind),data);
 form.remove();notice('Received. You can track the status in your account.');card(panel,kind,data)
 })
 }
}
function card(parent,type,item,uid){
 const box=el(parent,'article');el(box,'small',type.toUpperCase()+' · '+(typeof item.created==='number'?new Date(item.created).toLocaleDateString():'Just submitted'));
 el(box,'h3',item.name+' · '+item.area);const status=el(box,'strong',item.status);
 if(!uid)return;
 el(box,'p',item.email);el(box,'p',item.note);
 if(item.cv)action(box,'Download PDF',()=>{
 const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(item.cv),c=>c.charCodeAt(0))],{type:'application/pdf'}));
 const a=document.createElement('a');a.href=url;a.download='application.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 });
 for(const decision of ['Accepted','Declined'])action(box,decision==='Accepted'?'Accept':'Decline',async()=>{
 if(!confirm(decision+' — '+item.name+'?'))return;
 await set(path('applications/'+uid+'/'+type+'/status'),decision);status.textContent=decision;
 })
}
const rtl=localStorage.getItem('nt-lang')==='ar'
const tr=(en,ar)=>rtl?ar:en
let subscriptions=[]
function watch(key,fn,container){
 const session=version
 const stop=onValue(path(key),s=>{if(version===session)fn(s.val()||{})},()=>{if(version===session)el(container,'p',tr('Could not load this section.','تعذر تحميل القسم.'))})
 subscriptions.push(stop);return stop
}
const date=n=>n?new Date(n).toLocaleString(rtl?'ar-EG':'en-GB'):'—'
function field(root,title,tag,limit,value=''){
 const label=el(root,'label',title),f=el(label,tag);f.required=true;f.maxLength=limit;f.value=value;f.dir='auto';if(tag==='textarea')f.rows=4;return f
}
function saveForm(form,title,handler){
 const button=el(form,'button',title);button.type='submit'
 const feedback=el(form,'small');feedback.setAttribute('role','status')
 form.onsubmit=async e=>{
 e.preventDefault();if(button.disabled)return
 if([...form.querySelectorAll('input,textarea')].some(i=>!i.value.trim())){feedback.textContent=tr('Complete all fields.','أكمل كل الحقول.');return}
 button.disabled=true;feedback.textContent=tr('Saving…','جاري الحفظ…')
 try{await handler();feedback.textContent=tr('Saved','تم الحفظ')}
 catch{feedback.textContent=tr('Not saved. Check your connection and retry.','لم يتم الحفظ. تحقق من الاتصال وحاول مجددًا.')}
 finally{button.disabled=false}
 }
}
const launchPrices = Object.freeze({"Security report":20,"Security remediation":25,"Authorized penetration assessment":50,"Landing page":20,"Personal website":35,"Business website":60,"Online store":100,"Mobile app":100,"Desktop software":50,"Bug fixes":20,"Website updates":20,"API development":30,"Database services":25,"WordPress":20,"AI & automation":30,"ERP & CRM":150,"Website maintenance":20,"Security monitoring":25});
function startingPrice(service){return Object.hasOwn(launchPrices,service)?launchPrices[service]:null}
function newProject(parent,user){
 const box=el(parent,'details'),service=new URLSearchParams(location.search).get('service')
 box.open=!!service;el(box,'summary',tr('+ New message or project','＋ رسالة أو طلب مشروع جديد'))
 const form=el(box,'form')
 const name=field(form,tr('Name','اسمك'),'input',120,user.displayName||'')
 const area=field(form,tr('Service or subject','الخدمة أو الموضوع'),'input',160,(service||'').slice(0,160))
 const estimate=el(form,'p');const showEstimate=()=>{const price=startingPrice(area.value.trim());estimate.textContent=price===null?tr('Custom quote required','يحتاج عرض سعر'):tr('Starting at 
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function quotationPanel(parent,user,admin,uid,id){
 const section=el(parent,'section');el(section,'h3',tr('Final quotations','عروض الأسعار النهائية'));
 const base='quotations/'+uid+'/'+id, list=el(section,'div');
 if(admin){
 const form=el(section,'form'),amount=field(form,tr('USD amount','المبلغ بالدولار'),'input',20),scope=field(form,tr('Scope','نطاق العمل'),'textarea',2500);
 amount.type='number';amount.min='20';amount.max='1000000';amount.step='0.01';
 saveForm(form,tr('Issue quotation','إصدار عرض سعر'),async()=>{
 const cents=Math.round(Number(amount.value)*100);
 if(!Number.isSafeInteger(cents)||cents<2000||cents>100000000||!scope.value.trim())throw Error('Invalid quotation');
 if(!confirm('Issue quotation in USD?'))return;
 const quote=push(path(base));await update(path(''),{[base+'/'+quote.key]:{amountCents:cents,scope:scope.value.trim(),created:serverTimestamp()},['activeQuotations/'+uid+'/'+id]:quote.key});form.reset();
 });
 }
 watch(base,quotes=>{
 list.replaceChildren();
 for(const [qid,q] of Object.entries(quotes).sort((a,b)=>b[1].created-a[1].created)){
 const item=el(list,'article');el(item,'strong',new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(q.amountCents/100));el(item,'p',q.scope);el(item,'small',date(q.created));
 const state=el(item,'p');const controls=el(item,'div');
 watch('quotationDecisions/'+uid+'/'+id+'/'+qid,decision=>{
 const status=decision.status;state.textContent=status||tr('Pending','انتظار الموافقة');controls.replaceChildren();
 watch('activeQuotations/'+uid+'/'+id,active=>{controls.replaceChildren();if(!status&&active!==qid){state.textContent=tr('Superseded','عرض سابق');return;}if(!admin&&!status)for(const choice of ['Accepted','Rejected'])action(controls,choice,async()=>{
 if(confirm(choice+'?'))await set(path('quotationDecisions/'+uid+'/'+id+'/'+qid),{status:choice,created:serverTimestamp()});
 });
 },item);
 },item);
 }
 },section);
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 const price=startingPrice(item.area);el(box,'p',price===null?tr('Custom quote required','يحتاج عرض سعر'):tr('Current starting price: 
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 quotationPanel(box,user,admin,uid,id);
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
,'السعر يبدأ من 
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
)+price+tr(' USD — final quote depends on scope',' — السعر النهائي حسب نطاق العمل')};area.addEventListener('input',showEstimate);showEstimate();
 const note=field(form,tr('Message','الرسالة'),'textarea',2500)
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
,'السعر الابتدائي الحالي: 
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
,'السعر يبدأ من 
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
)+price+tr(' USD — final quote depends on scope',' — السعر النهائي حسب نطاق العمل')};area.addEventListener('input',showEstimate);showEstimate();
 const note=field(form,tr('Message','الرسالة'),'textarea',2500)
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
)+price+tr(' USD (not an agreed quote)',' — ليس عرض سعر نهائي'));
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
,'السعر يبدأ من 
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
)+price+tr(' USD — final quote depends on scope',' — السعر النهائي حسب نطاق العمل')};area.addEventListener('input',showEstimate);showEstimate();
 const note=field(form,tr('Message','الرسالة'),'textarea',2500)
 el(form,'small',tr('Visible to you and NORTRIVE management. Do not send passwords or sensitive information.','الرسالة متاحة لك ولإدارة نورتريف. لا ترسل كلمات مرور أو معلومات حساسة.'))
 saveForm(form,tr('Send to NORTRIVE','إرسال إلى نورتريف'),async()=>{
 await set(push(path('projects/'+user.uid)),{name:name.value.trim(),area:area.value.trim(),note:note.value.trim(),email:user.email,status:'Pending',created:serverTimestamp()})
 note.value='';box.open=false;history.replaceState(null,'',location.pathname);notice(tr('Message sent. Open your conversation to see replies.','تم إرسال رسالتك. افتح المحادثة لمتابعة الردود.'))
 })
}
function threads(parent,user,admin){
 const search=el(parent,'input');search.type='search';search.placeholder=tr('Search messages, names or services','بحث بالرسالة أو الاسم أو الخدمة')
 const summary=el(parent,'p'),list=el(parent,'div'),nodes=new Map()
 const filter=()=>{for(const entry of nodes.values())entry.box.hidden=!entry.box.textContent.toLowerCase().includes(search.value.trim().toLowerCase())}
 search.oninput=filter
 watch(admin?'projects':'projects/'+user.uid,data=>{
 const entries=Object.entries(admin?data:{[user.uid]:data}).flatMap(([uid,items])=>Object.entries(items).map(([id,item])=>({uid,id,item})))
 summary.textContent=tr('Conversations','المحادثات')+' · '+entries.length+'  /  '+tr('Pending','قيد المراجعة')+' · '+entries.filter(x=>x.item.status==='Pending').length
 for(const {uid,id,item} of entries.sort((a,b)=>a.item.created-b.item.created)){
 const key=uid+'/'+id
 if(nodes.has(key)){nodes.get(key).state.textContent=item.status;continue}
 const box=el(list,'details');list.prepend(box)
 const heading=el(box,'summary',item.area+' · '+item.name+'  '),state=el(heading,'small',item.status)
 nodes.set(key,{box,state})
 const activity=el(heading,'span')
 el(box,'small',item.email+' · '+date(item.created))
 el(box,'p',item.note).dir='auto'
 if(admin){
 const controls=el(box,'div')
 for(const decision of ['Accepted','Declined','Pending'])action(controls,decision,async()=>{
 if(confirm(decision+' — '+item.name+'?'))await set(path('projects/'+key+'/status'),decision)
 })
 }
 const timeline=el(box,'div'),form=el(box,'form'),reply=field(form,tr('Reply','اكتب ردك'),'textarea',2500)
 const route='conversations/'+key
 watch(route,rows=>{
 timeline.replaceChildren()
 const messages=Object.values(rows).sort((a,b)=>a.created-b.created)
 for(const m of messages){
 const line=el(timeline,'article');line.className=m.role==='team'?'staff':'client'
 el(line,'small',(m.role==='team'?'NORTRIVE':item.name)+' · '+date(m.created));el(line,'p',m.text).dir='auto'
 }
 const last=messages.at(-1)
 if(last){activity.textContent=(last.role==='team'?'NORTRIVE':item.name)+' · '+date(last.created)+' · '+last.text.slice(0,65)}
 box.dataset.time=last?.created||item.created
 const before=[...list.children].find(n=>n!==box&&Number(n.dataset.time)<Number(box.dataset.time))
 if(before!==box.nextElementSibling)list.insertBefore(box,before||null)
 filter()
 },box)
 saveForm(form,tr('Send reply','إرسال الرد'),async()=>{
 await set(push(path(route)),{role:admin?'team':'client',text:reply.value.trim(),created:serverTimestamp()});reply.value=''
 })
 }
 filter()
 },parent)
}
function editor(parent){
 const form=el(parent,'form'),label=el(form,'label','مكان النشر / Page'),page=el(label,'select')
 for(const name of ['home','services','training','work','company','team','careers','partners','tech','resources','incident','contact','login']){
 const option=el(page,'option',name);option.value=name
 }
 const fields={}
 for(const [key,title] of Object.entries({title:'English title',titleAr:'العنوان العربي',body:'English description',bodyAr:'التفاصيل بالعربي'})){
 const short=key.startsWith('title')
 fields[key]=field(form,title,short?'input':'textarea',short?120:4000)
 }
 let current=null
 const reset=()=>{current=null;form.reset()}
 action(form,'Clear / إلغاء التعديل',reset)
 el(form,'small','المحتوى المنشور عام. لا تضع بيانات خاصة. / Public content only.')
 saveForm(form,'Publish / نشر على الموقع',async()=>{
 const record={page:page.value}
 for(const [k,f] of Object.entries(fields))record[k]=f.value.trim()
 if(!confirm('Publish publicly? / تأكيد النشر للزوار؟'))throw Error()
 await set(current?path('content/'+current):push(path('content')),record);reset()
 })
 const items=el(parent,'div')
 watch('content',all=>{
 items.replaceChildren()
 for(const [id,x] of Object.entries(all).reverse()){
 const box=el(items,'article');el(box,'h3',x.titleAr+' · '+x.title);el(box,'small',x.page)
 action(box,'Edit / تعديل',()=>{current=id;page.value=x.page;for(const [k,f] of Object.entries(fields))f.value=x[k];form.scrollIntoView();fields.title.focus()})
 action(box,'Remove / حذف',async()=>{if(confirm('Delete / حذف '+x.title+'?')){await set(path('content/'+id),null);if(current===id)reset()}})
 }
 },parent)
}
function dashboard(user,isAdmin,mine){
 document.body.classList.add('workspace')
 const root=el(panel,'section');root.dir=rtl?'rtl':'ltr'
 el(root,'h2',isAdmin?tr('Administration','لوحة الإدارة'):tr('My account','حسابي'))
 const metrics=el(root,'div');metrics.className='metrics'
 function counter(label){const part=el(metrics,'div');el(part,'small',label);return el(part,'strong','…')}
 const tabs=el(root,'div');tabs.className='switches'
 const screens=el(root,'div')
 function tab(title){
 const view=el(screens,'section'),b=el(tabs,'button',title);b.type='button'
 view.hidden=tabs.children.length>1;b.setAttribute('aria-pressed',String(!view.hidden))
 b.onclick=()=>{for(const n of screens.children)n.hidden=n!==view;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n===b))}
 return view
 }
 if(isAdmin){
 const users=counter(tr('Accounts seen','حسابات دخلت')),verified=counter(tr('Verified','بريد مؤكد')),apps=counter(tr('Applications','طلبات التقديم')),projects=counter(tr('Enquiries','طلبات ورسائل'))
 const inbox=tab(tr('Inbox','الوارد')),applications=tab(tr('Applications','التقديمات')),accounts=tab(tr('Accounts','الحسابات')),posts=tab(tr('Website content','محتوى الموقع'))
 threads(inbox,user,true)
 const applicationsSearch=el(applications,'input');applicationsSearch.placeholder=tr('Name, email, area or status','اسم أو بريد أو تخصص أو حالة')
 const results=el(applications,'div')
 applicationsSearch.oninput=()=>{for(const box of results.children)box.hidden=!box.textContent.toLowerCase().includes(applicationsSearch.value.toLowerCase())}
 const info=el(accounts,'p',tr('Unique accounts observed since tracking began. Latest sign-in is from Firebase Authentication.','حسابات فريدة ظهرت منذ تفعيل المتابعة. وقت آخر دخول مأخوذ من Firebase.'))
 const query=el(accounts,'input');query.placeholder=tr('Find by email','بحث بالبريد')
 const rows=el(accounts,'div')
 let members={},requests={},forms={}
 function report(){
 const records=Object.entries(members).sort((a,b)=>b[1].signedIn-a[1].signedIn)
 users.textContent=records.length;verified.textContent=records.filter(([,m])=>m.verified).length
 rows.replaceChildren()
 for(const [uid,m] of records){
 if(!m.email.toLowerCase().includes(query.value.trim().toLowerCase()))continue
 const box=el(rows,'article');el(box,'h3',m.email);el(box,'small',(m.verified?tr('Verified','مؤكد'):tr('Unverified','غير مؤكد'))+' · '+tr('Last sign-in','آخر دخول')+' '+date(m.signedIn*1000))
 for(const [kind,r] of [...Object.entries(forms[uid]||{}),...Object.values(requests[uid]||{}).map(v=>['Project',v])])el(box,'p',kind+' · '+r.area+' · '+r.status)
 }
 }
 query.oninput=report
 watch('members',data=>{members=data;report()},accounts)
 watch('projects',data=>{requests=data;projects.textContent=Object.values(data).reduce((n,v)=>n+Object.keys(v).length,0);report()},inbox)
 watch('applications',data=>{
 forms=data;results.replaceChildren()
 const items=Object.entries(data).flatMap(([uid,group])=>Object.entries(group).map(([type,item])=>({uid,type,item}))).sort((a,b)=>b.item.created-a.item.created)
 apps.textContent=items.length
 for(const {uid,type,item} of items)card(results,type,item,uid)
 if(!items.length)el(results,'p',tr('No applications yet.','لا توجد تقديمات حتى الآن.'))
 applicationsSearch.oninput();report()
 },applications)
 editor(posts)
 }
 const personal=tab(tr('My conversations','محادثاتي'))
 newProject(personal,user);threads(personal,user,false)
 const own=tab(tr('My applications','طلباتي'))
 if(!Object.keys(mine).length)el(own,'p',tr('No applications yet.','لم تقدم أي طلبات بعد.'))
 for(const [type,item] of Object.entries(mine))card(own,type,item)
 if(location.search.includes('service='))tabs.children[tabs.children.length-2].click()
}

let version=0;
async function render(user){
 subscriptions.splice(0).forEach(stop=>stop())
 document.body.classList.remove('workspace')
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 account();el(panel,'p',tr('We record your email, verification status and latest sign-in for account management.','نسجّل البريد وحالة تأكيده ووقت آخر دخول لإدارة الحسابات.'));return
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 user.getIdTokenResult().then(token=>{
 if(v!==version||!token.claims.email)return
 return set(path('members/'+user.uid),{email:token.claims.email,verified:token.claims.email_verified===true,signedIn:token.claims.auth_time})
 }).catch(()=>{if(v===version)el(panel,'small',tr('Account activity unavailable','تعذّر تحديث نشاط الحساب'))})
 if(!user.email){el(panel,'p',tr('This provider did not share an email. Sign out and continue with your email.','لم نحصل على بريد من مزود الدخول. سجّل الخروج ثم استخدم البريد الإلكتروني.'));return}
 if(!user.emailVerified){
 el(panel,'p',tr('Verify your email before submitting. After opening the link in your inbox, refresh this page.','أكد بريدك الإلكتروني من الرسالة ثم حدّث الصفحة قبل التقديم.'));
 action(panel,tr('Send verification email','إرسال رسالة تأكيد'),async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,tr('Refresh','تحديث'),async()=>{await user.reload();await user.getIdToken(true);location.reload()});return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 let admin=false
 try{await get(path('review'));admin=true}catch{}
 if(v===version)dashboard(user,admin,mine)
}
const activeMethods=["google"];
auth.languageCode=rtl?"ar":"en";
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
