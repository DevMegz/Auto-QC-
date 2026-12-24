// Quick check: node test_engine.js
const {check,summarise}=require('./engine.js');
const bad={"Merit_LinkedIn Page":"https://in.linkedin.com/in/x?a=1","Merit_Account: Phone":"+44 (0)20-8054 3220","Merit_Contact Mailing Street":"PO Box 12, Main St,","Merit_Contact Mailing Country":"England"};
const good={"Merit_LinkedIn Page":"www.linkedin.com/in/tom/","Merit_Account: Phone":"+91 22 12345678","Merit_Title":"Partner","Merit_Contact_Link":"x"};
const moved={"Mailing Street":"5 Oak Ave","Mailing Country":"United States","Mailing City":"Dallas","Merit_Contact Mailing City":"Singapore","Merit_Contact Mailing Country":"Singapore","Merit_Comment":"ok"};
const ids=r=>check(r).map(x=>x.rule);
const need=(c,m)=>{if(!c){console.error("FAIL:",m);process.exit(1)}};
need(["LI-01","LI-05","LI-07","AP-08","AD-28","AD-27","AD-44"].every(x=>ids(bad).includes(x)),"bad record rules");
need(ids(good).join()==="LI-09","clean record yields only manual LinkedIn check");
need(ids(moved).includes("AD-50"),"country change comment");
console.log("engine OK; sample result:",JSON.stringify(summarise([good,moved]).map(s=>s.res)));
