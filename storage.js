/* storage.js */
const LS_ORDERS="caisse_orders_v4",LS_DATA="caisse_data_v4";
function lsGet(k){try{const r=localStorage.getItem(k);return r?JSON.parse(r):null;}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));showLsStatus("✓","saved");return true;}catch(e){showLsStatus("⚠","error");return false;}}
let _lsT=null;
function showLsStatus(msg,cls){const el=document.getElementById("ls-status");el.textContent=msg;el.className="ls-status "+cls;clearTimeout(_lsT);_lsT=setTimeout(()=>{el.className="ls-status hidden";},1800);}
function saveData(){lsSet(LS_DATA,data);}
function saveOrders(){lsSet(LS_ORDERS,orders);}
function loadData(){
  const s=lsGet(LS_DATA);if(!s)return JSON.parse(JSON.stringify(DEFAULT_DATA));
  const d=s,def=DEFAULT_DATA;
  if(!d.pools)d.pools={};if(!d.menus)d.menus={};if(!d.supplements)d.supplements={};
  Object.keys(def.pools).forEach(k=>{if(!d.pools[k])d.pools[k]=JSON.parse(JSON.stringify(def.pools[k]));});
  Object.keys(def.menus).forEach(k=>{if(!d.menus[k])d.menus[k]=JSON.parse(JSON.stringify(def.menus[k]));});
  Object.keys(def.supplements).forEach(k=>{if(!d.supplements[k])d.supplements[k]=JSON.parse(JSON.stringify(def.supplements[k]));});
  return d;
}
function loadOrders(){const s=lsGet(LS_ORDERS);if(!s||!Array.isArray(s))return[];return s.map(o=>({...o,time:new Date(o.time)}));}
