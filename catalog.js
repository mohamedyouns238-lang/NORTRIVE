import {onValue,ref} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js'
const defaults={
  "security-report": {
    "name": "Security report",
    "nameAr": "تقرير أمني",
    "cents": 2000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "security-remediation": {
    "name": "Security remediation",
    "nameAr": "إصلاح الثغرات",
    "cents": 2500,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "authorized-penetration-assessment": {
    "name": "Authorized penetration assessment",
    "nameAr": "تقييم اختراق مصرح به",
    "cents": 5000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "landing-page": {
    "name": "Landing page",
    "nameAr": "صفحة هبوط",
    "cents": 2000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "personal-website": {
    "name": "Personal website",
    "nameAr": "موقع شخصي",
    "cents": 3500,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "business-website": {
    "name": "Business website",
    "nameAr": "موقع شركة",
    "cents": 6000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "online-store": {
    "name": "Online store",
    "nameAr": "متجر إلكتروني",
    "cents": 10000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "mobile-app": {
    "name": "Mobile app",
    "nameAr": "تطبيق موبايل",
    "cents": 10000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "desktop-software": {
    "name": "Desktop software",
    "nameAr": "برنامج سطح مكتب",
    "cents": 5000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "bug-fixes": {
    "name": "Bug fixes",
    "nameAr": "إصلاح أخطاء",
    "cents": 2000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "website-updates": {
    "name": "Website updates",
    "nameAr": "تعديل المواقع",
    "cents": 2000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "api-development": {
    "name": "API development",
    "nameAr": "تطوير API",
    "cents": 3000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "database-services": {
    "name": "Database services",
    "nameAr": "قواعد البيانات",
    "cents": 2500,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "wordpress": {
    "name": "WordPress",
    "nameAr": "ووردبريس",
    "cents": 2000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "ai-automation": {
    "name": "AI & automation",
    "nameAr": "الذكاء الاصطناعي والأتمتة",
    "cents": 3000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "erp-crm": {
    "name": "ERP & CRM",
    "nameAr": "أنظمة ERP وCRM",
    "cents": 15000,
    "monthly": false,
    "sale": 0,
    "until": 0
  },
  "website-maintenance": {
    "name": "Website maintenance",
    "nameAr": "صيانة المواقع",
    "cents": 2000,
    "monthly": true,
    "sale": 0,
    "until": 0
  },
  "security-monitoring": {
    "name": "Security monitoring",
    "nameAr": "مراقبة أمنية",
    "cents": 2500,
    "monthly": true,
    "sale": 0,
    "until": 0
  }
}
export const usd=cents=>'$'+(cents/100).toFixed(2).replace(/\.00$/,'')
export const current=(p,time=Date.now())=>p.sale&&p.until>time?p.sale:p.cents
export function subscribe(db,show,fail){
 let rows,offset=0,timer,signature
 const clock=()=>Date.now()+offset
 function draw(){
   clearTimeout(timer)
   if(!rows)return
   const now=clock(),items=Object.values(rows)
   const next=Math.min(...items.map(p=>p.until).filter(n=>n>now))
   if(Number.isFinite(next))timer=setTimeout(draw,Math.min(2147483647,next-now+5))
   const key=JSON.stringify(items.map(p=>current(p,now)))
   if(key!==signature){signature=key;show(rows,clock)}
 }
 const timeStop=onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=s.val()||0;draw()})
 const stop=onValue(ref(db,'pricing'),s=>{rows={...defaults,...s.val()};signature=null;draw()},()=>{rows=null;clearTimeout(timer);fail()})
 const refresh=()=>{if(!document.hidden)draw()}
 document.addEventListener('visibilitychange',refresh)
 return ()=>{stop();timeStop();clearTimeout(timer);document.removeEventListener('visibilitychange',refresh)}
}
