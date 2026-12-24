const RULES={
"LI-01":["§3.1","Minor","LinkedIn URL starts with www."],"LI-02":["§3.1","Minor","LinkedIn URL ends with /"],"LI-03":["§3.1","Minor","No % in LinkedIn URL"],"LI-04":["§3.1","Minor","No ?? in LinkedIn URL"],"LI-05":["§3.1","Minor","No LinkedIn subdomains"],"LI-06":["§3.1","Minor","No parameters/non-standard elements"],"LI-07":["§3.1","Minor","Final format www.linkedin.com/…/"],"LI-09":["§3.3","Critical","URL opens the contact's own profile (live check unavailable)"],
"AP-07":["§4.6","Minor","Account phone format +CC City Number"],"AP-08":["§4.6","Minor","No brackets/hyphens in account phone"],"DP-05":["§5.5","Minor","Direct phone format"],"MP-05":["§6.5","Minor","Mobile phone format"],"EX-02":["§6.5, §73","Major","Extension requires switchboard in Direct Phone"],
"AD-06":["§9, §75.3","Major","Address needs company-website evidence link"],"AD-27":["§22","Minor","No trailing comma/space in Street"],"AD-28":["§23","Major","Remove PO Box/Post Box/Post Bus/CS from Street"],"AD-35":["§29","Minor","'City' removed for New York City"],"AD-36":["§30","Minor","Remove Copenhagen C/V designation + comment"],"AD-39":["§32","Minor","Bengaluru not Bangalore"],"AD-41":["§34","Minor","State in full, no abbreviation"],"AD-44":["§37","Major","Country per client picklist (known variants only)"],"AD-45":["§38","Minor","Remove country prefix from postal code"],"AD-48":["§41","Major","Unchanged client address must be left blank"],"AD-50":["§43, §68","Major","Country change requires removal comment"],
"JT-03":["§49","Minor","Use & instead of 'and' in new titles"],"JT-20":["§64","Major","Title needs source evidence link"],
"EM-04":["§67.3","Major","Bounce status recorded for every email"],"EM-07":["§67.3","Major","Failed Merit-constructed email must be discarded"],
"ES-04":["§57.1, §70","Review","Left status needs support when bounce is PASS/UNKNOWN"],"PA-06":["§72.3","Minor","Practice Areas comma-separated"],
"GEN-05":["§75.2","Minor","No stray spaces/commas/full stops"],"GEN-07":["§75.8","Minor","Remove accents from City/State/Country"],"SRC-01":["§75.2","Review","Source cell holds an Excel error value"]};
const g=(r,k)=>{const v=r[k];return v==null?"":String(v)};
const T=s=>s.trim();
function check(r){
 const out=[];const add=(id,field,msg,status)=>out.push({rule:id,sop:RULES[id][0],sev:RULES[id][1],field,msg,status:status||(RULES[id][1]==="Review"?"Manual Review Required":"Verified Incorrect")});
 for(const k in r){if(/^#(VALUE|REF|N\/A|DIV\/0|NAME|NUM|NULL)/.test(g(r,k)))add("SRC-01",k,"Source value '"+g(r,k)+"' is an Excel error, not data")}
 // LinkedIn
 const li=g(r,"Merit_LinkedIn Page");
 if(T(li)){
  if(!/^www\./i.test(li))add("LI-01","Merit_LinkedIn Page","Must start with www.");
  if(!/\/$/.test(li))add("LI-02","Merit_LinkedIn Page","Must end with /");
  if(li.includes("%"))add("LI-03","Merit_LinkedIn Page","Contains %");
  if(li.includes("??"))add("LI-04","Merit_LinkedIn Page","Contains ??");
  const h=li.replace(/^https?:\/\//i,"").split("/")[0].toLowerCase();
  if(/linkedin\.com$/.test(h)&&h!=="www.linkedin.com")add("LI-05","Merit_LinkedIn Page","Subdomain '"+h.replace(".linkedin.com","")+"' not allowed");
  if(/[?#]/.test(li.replace("??","")))add("LI-06","Merit_LinkedIn Page","Contains parameters or fragment");
  if(/^https?:\/\//i.test(li))add("LI-07","Merit_LinkedIn Page","Remove https:// – format is www.linkedin.com/…/");
  add("LI-09","Merit_LinkedIn Page","Manual Verification Required – profile identity/live validity not checked","Manual Review Required");
 }
 // Phones
 const ph=(f,id)=>{const v=T(g(r,f));if(!v)return;
  if(/[()\-.]/.test(v))add(id==="AP-07"?"AP-08":id,f,"Contains brackets/hyphens/dots: "+v);
  const c=v.replace(/[()\-.]/g," ").replace(/\s+/g," ").trim();
  if(!/^\+/.test(c))add(id,f,"Missing leading + and country code: "+v);
  else if(/^\+\d{1,3}\s?0/.test(c)&&/^\+44\s?0/.test(c))add(id,f,"Trunk 0 after country code: "+v);
  else if(!/^\+\d{1,3} \d{1,5} \d{4,12}$/.test(c))add(id,f,"Not in +CC City Number format: "+v);};
 ph("Merit_Account: Phone","AP-07");ph("Merit_Contact Phone","DP-05");ph("Merit_Contact Mobile Phone","MP-05");
 if(T(g(r,"Merit_Contact Location Extension"))&&!T(g(r,"Merit_Contact Phone")))add("EX-02","Merit_Contact Location Extension","Extension filled but Direct Phone (switchboard) is blank");
 // Address
 const S="Merit_Contact Mailing Street",C="Merit_Contact Mailing City",ST="Merit_Contact Mailing State/Province",Z="Merit_Contact Mailing Zip/Postal Code",CO="Merit_Contact Mailing Country";
 const st=g(r,S),ci=g(r,C),sp=g(r,ST),zp=g(r,Z),co=g(r,CO);
 if(/[,\s]$/.test(st))add("AD-27",S,"Trailing comma/space");
 if(/\b(P\.?\s?O\.?\s?Box|Post\s?Box|Post\s?Bus|Postbus)\b|(^|[\s,])CS\s?\d/i.test(st))add("AD-28",S,"Postal-only element in Street: "+st);
 if(/^new york city$/i.test(T(ci)))add("AD-35",C,"Use 'New York'");
 if(/^copenhagen\s+[cv]$/i.test(T(ci))&&!T(g(r,"Merit_Comment")))add("AD-36",C,"Remove ' C/V' and add comment with original designation");
 if(/bangalore/i.test(ci))add("AD-39",C,"Use Bengaluru");
 if(/^[A-Z]{2}$/.test(T(sp)))add("AD-41",ST,"Abbreviation '"+sp+"' – use full name");
 if(/^(england|scotland|wales|northern ireland|uk|usa|us|u\.s\.a\.?)$/i.test(T(co)))add("AD-44",CO,"'"+co+"' is not a picklist value (e.g. United Kingdom / United States)");
 if(/^(L|DE|D|CH|FR|NL)-\s?\d/i.test(T(zp)))add("AD-45",Z,"Remove country prefix: "+zp);
 const cl=["Street","City","State/Province","Zip/Postal Code"].map(x=>T(g(r,"Mailing "+x)));
 const nw=[st,ci,sp,zp].map(T);
 if(nw.every((x,i)=>x&&x.toLowerCase()===cl[i].toLowerCase()))add("AD-48","Merit address","Identical to client address – leave Merit fields blank");
 const clc=T(g(r,"Mailing Country"));
 if(clc&&T(co)&&clc.toLowerCase()!==T(co).toLowerCase()){
  const gone=["Street","City","State/Province","Zip/Postal Code"].filter((x,i)=>cl[i]&&!nw[i]);
  if(gone.length&&!/remove/i.test(g(r,"Merit_Comment")))add("AD-50","Merit_Comment","Country changed ("+clc+" → "+co+"); comment must list: Remove "+gone.join(", ")+" from the Client Data");
 }
 if([st,ci,sp,zp].some(x=>T(x))&&!T(g(r,"Merit_Contact_Address_link")))add("AD-06","Merit_Contact_Address_link","Address filled but no website source link",  "Insufficient Evidence");
 // Title
 const ti=g(r,"Merit_Title");
 if(/\band\b/i.test(ti))add("JT-03","Merit_Title","'and' → '&' (check source punctuation first, AMB-08)","Manual Review Required");
 if(T(ti)&&!T(g(r,"Merit_Contact_Link")))add("JT-20","Merit_Contact_Link","Title filled but no source link","Insufficient Evidence");
 // Email
 const em=T(g(r,"Email")),mem=T(g(r,"Merit_Email (if blank)")),cb=T(g(r,"Client Side Email Bounce Status")).toUpperCase(),mb=T(g(r,"Merit Side Email Bounce Status")).toUpperCase();
 const ok=["PASS","FAIL","UNKNOWN"];
 if(em&&!ok.includes(cb))add("EM-04","Client Side Email Bounce Status","Email present but bounce status '"+(cb||"blank")+"' (Not Tested cannot pass)");
 if(mem&&!ok.includes(mb))add("EM-04","Merit Side Email Bounce Status","Merit email present but bounce status '"+(mb||"blank")+"'");
 if(mem&&mb==="FAIL")add("EM-07","Merit_Email (if blank)","Merit-constructed email FAILED – must be discarded");
 // Status
 const lf=T(g(r,"Merit_Left Firm/Company"));
 if(lf&&!/^(false|no|0)$/i.test(lf)&&[cb,mb].some(x=>x==="PASS"||x==="UNKNOWN"))add("ES-04","Merit_Left Firm/Company","Marked left but bounce is PASS/UNKNOWN – query with evidence");
 // Practice area
 const pa=g(r,"Merit_Practice Area");
 if(/;|\/|,\s*&|\band\b/i.test(pa))add("PA-06","Merit_Practice Area","Use commas only between areas (found ; / 'and' or ', &')");
 // General
 for(const k in r){if(!k.startsWith("Merit_")||/link|LinkedIn|Email|Comment/i.test(k))continue;const v=g(r,k);if(!v)continue;
  if(/^\s|\s$|\s,|\s{2,}|[.,]$/.test(v)&&!(k===S&&/[,\s]$/.test(v)))add("GEN-05",k,"Stray space/comma/full stop in '"+v+"'");}
 for(const k of [C,ST,CO]){const v=g(r,k);if(v&&v.normalize("NFD").replace(/[\u0300-\u036f]/g,"")!==v)add("GEN-07",k,"Accent in '"+v+"'");}
 return out;
}
function summarise(rows){
 return rows.map((r,i)=>{const f=check(r);let res="Pass";
  if(f.some(x=>x.sev==="Critical"&&x.status==="Verified Incorrect"||x.sev==="Major"))res="Fail";
  else if(f.some(x=>x.status!=="Verified Incorrect"||x.sev==="Review"||x.sev==="Critical"))res="Review";
  else if(f.length)res="Fail";
  return{idx:i+1,id:g(r,"Contact ID")||g(r,"Account ID")||"row "+(i+2),name:(g(r,"First Name")+" "+g(r,"Last Name")).trim(),res,f}});
}
if(typeof module!=="undefined")module.exports={RULES,check,summarise};
