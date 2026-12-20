import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,GoogleAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getDatabase,get,set,ref,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
const app=initializeApp({...{apiKey:"AIzaSyBEEOChSWK5OvDjuV6h97ZclIUliqEYub8",authDomain:"nortrive-ab010.firebaseapp.com",projectId:"nortrive-ab010",storageBucket:"nortrive-ab010.firebasestorage.app",messagingSenderId:"337127050732",appId:"1:337127050732:web:ba06d669193b2d0e2944c9"},databaseURL:"https://nortrive-ab010-default-rtdb.europe-west1.firebasedatabase.app"});
const auth=getAuth(app),db=getDatabase(app),path=x=>ref(db,x);
const kind=document.body.dataset.page,login=kind==='login',partner=kind==='partnerships';
const panel=document.querySelector('#panel'),msg=document.querySelector('#msg');
const notice=x=>msg.textContent=x;
const el=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
const errors={'auth/invalid-credential':'Check your email and password.','auth/email-already-in-use':'Try signing in or resetting your password.','auth/too-many-requests':'Too many attempts. Please try again later.','auth/popup-closed-by-user':'Google sign-in was cancelled.','auth/weak-password':'Choose a stronger password.','auth/network-request-failed':'Please check your connection.'};
async function run(button,fn){
 button.disabled=true;notice('Working…');
 try{await fn();if(msg.textContent==='Working…')notice('')}
 catch(e){notice(errors[e.code]||'Could not complete this step. Check your connection and try again.')}
 finally{button.disabled=false}
}
function action(parent,label,fn){
 const b=el(parent,'button',label);b.type='button';b.onclick=()=>run(b,fn);return b
}
function account(){
 panel.innerHTML='<h2>Sign in</h2><form><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Password<input name="pass" type="password" required autocomplete="current-password"></label><small hidden>Choose a separate password of at least 8 characters.</small><button type="submit">Sign in</button></form>';
 const form=panel.querySelector('form'),{email,pass}=form.elements,submit=form.querySelector('button');
 let creating=false;
 const change=el(form,'button','Create account');change.type='button';
 const reset=action(form,'Forgot password?',async()=>{if(!email.reportValidity())return;await sendPasswordResetEmail(auth,email.value.trim());notice('If this email has an account, check your inbox for a reset link.')});
 reset.className='reset';
 change.onclick=()=>{
  if(submit.disabled)return;
  creating=!creating;notice('');
  panel.querySelector('h2').textContent=submit.textContent=creating?'Create account':'Sign in';
  change.textContent=creating?'Back to sign in':'Create account';
  reset.hidden=creating;form.querySelector('small').hidden=!creating;
  pass.value='';pass.autocomplete=creating?'new-password':'current-password';
  if(creating)pass.minLength=8;else pass.removeAttribute('minlength');
  (email.value?pass:email).focus()
 };
 form.onsubmit=e=>{
  e.preventDefault();if(submit.disabled)return;
  run(submit,async()=>{
   if(!creating)return signInWithEmailAndPassword(auth,email.value.trim(),pass.value);
   const {user}=await createUserWithEmailAndPassword(auth,email.value.trim(),pass.value);
   try{await sendEmailVerification(user);notice('Check your inbox to verify your email. Then refresh this page.')}
   catch{notice('Account created. Use Send verification email to request a new link.')}
  })
 };
 if(GOOGLE_ENABLED)action(form,'Continue with Google',()=>signInWithPopup(auth,new GoogleAuthProvider()));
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
let version=0;
async function render(user){
 document.getElementById('retryPortal')?.remove();const v=++version;panel.replaceChildren();notice('');
 document.querySelector('a[href="login.html"]').textContent=user?'Account':'Login';
 if(!user){
 
 return account()
 }
 el(panel,'small',user.email);action(panel,'Sign out',()=>signOut(auth));
 if(!user.emailVerified){
 el(panel,'p','Verify your email before submitting. After opening the link in your inbox, refresh this page.');
 action(panel,'Send verification email',async()=>{await sendEmailVerification(user);notice('Check your inbox.')});
 action(panel,'Refresh',()=>location.reload());return
 }
 const mine=(await get(path('applications/'+user.uid))).val()||{};
 if(v!==version)return;
 if(!login)return mine[kind]?card(panel,kind,mine[kind]):application(user);
 el(panel,'h2','My applications');
 if(!Object.keys(mine).length)el(panel,'p','No applications yet. Choose training, careers or partnerships above.');
 for(const [type,item] of Object.entries(mine))card(panel,type,item);
 try{await get(path('review'))}catch{return}
 if(v!==version)return;
 const list=el(panel,'section');
 action(panel,'Review all applications',async()=>{
 const all=(await get(path('applications'))).val()||{};list.replaceChildren();
 if(!Object.keys(all).length)el(list,'p','No submissions yet.');
 for(const [uid,items] of Object.entries(all))for(const [type,item] of Object.entries(items))card(list,type,item,uid)
 })
}
const GOOGLE_ENABLED=false;
onAuthStateChanged(auth,user=>render(user).catch(()=>notice('Could not load your account. Refresh to retry.')));
