/* app.js */
const GARNITURES=["Salade","Tomates","Oignons"];
const MENU_KEYS=["burger","wrap"];
const DEFAULT_DATA={
  pools:{
    burger:[{id:"b1",name:"Classic Burger",price:9.5},{id:"b2",name:"Double Burger",price:11.5},{id:"b3",name:"Cheese Burger",price:10},{id:"b4",name:"BBQ Burger",price:10.5}],
    burgerS:[{id:"bs1",name:"Classic Burger",price:6.5},{id:"bs2",name:"Double Burger",price:8.5},{id:"bs3",name:"Cheese Burger",price:7}],
    wrap:[{id:"w1",name:"Wrap Poulet",price:9},{id:"w2",name:"Wrap Légumes",price:8.5},{id:"w3",name:"Wrap Falafel",price:8}],
    wrapS:[{id:"ws1",name:"Wrap Poulet",price:6},{id:"ws2",name:"Wrap Légumes",price:5.5},{id:"ws3",name:"Wrap Falafel",price:5}],
    snack:[{id:"pf1",name:"Mini Burger",price:5.5},{id:"pf2",name:"Nuggets x6",price:4.5},{id:"pf3",name:"Hot Dog",price:4},{id:"pf4",name:"Onion Rings",price:3.5}],
    boisson:[{id:"bo1",name:"Coca-Cola",price:2.5},{id:"bo2",name:"Eau plate",price:1.5},{id:"bo3",name:"Jus d'orange",price:2.5},{id:"bo4",name:"Ice Tea",price:2},{id:"bo5",name:"Café",price:1.8}],
  },
  menus:{
    burger:{label:"🍔 Menu Burger",color:"#FF6B35",include:"Burger + Frites + Boisson",extrasKey:"burger",poolKey:"burger"},
    wrap:{label:"🌯 Menu Wrap",color:"#4CAF8A",include:"Wrap + Frites + Boisson",extrasKey:"wrap",poolKey:"wrap"},
    petitFaim:{label:"😋 Petite Faim",color:"#9B59B6",include:"Snack seul",extrasKey:"snack",poolKey:"snack"},
    burgerSeul:{label:"🍔 Burger Seul",color:"#E67E22",include:"Burger seul",extrasKey:"burger",poolKey:"burgerS"},
    wrapSeul:{label:"🌯 Wrap Seul",color:"#2ECC71",include:"Wrap seul",extrasKey:"wrap",poolKey:"wrapS"},
    boissons:{label:"🥤 Boissons",color:"#3498DB",include:"Boisson seule",extrasKey:"boisson",poolKey:"boisson"},
  },
  supplements:{
    burger:[{id:"sup1",name:"+ Bacon",price:1.5},{id:"sup2",name:"+ Cheddar",price:.8},{id:"sup3",name:"+ Avocat",price:1.2},{id:"sup4",name:"+ Oeuf",price:1}],
    wrap:[{id:"sw1",name:"+ Fromage",price:.8},{id:"sw2",name:"+ Avocat",price:1.2},{id:"sw3",name:"+ Double Poulet",price:2}],
    snack:[{id:"ss1",name:"+ Sauce Dip",price:.5},{id:"ss2",name:"+ Extra Portion",price:1.5}],
    boisson:[],
  }
};

let data,orders,cart=[],activeTab,currentView="menu";
let orderCounter=1,_idCtr=9000;
function uid(){return"i"+(++_idCtr);}

function initApp(){
  data=loadData();orders=loadOrders();
  activeTab=Object.keys(data.menus)[0];
  if(orders.length)orderCounter=Math.max(...orders.map(o=>o.id))+1;
  renderAll();
}

function fp(p){return(+p).toFixed(2).replace(".",",")+"\u00a0€";}
function ft(d){return new Date(d).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});}
function fd(d){return new Date(d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"});}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

function getPoolItems(mk){return data.pools[data.menus[mk].poolKey]||[];}
function getAllItems(){return Object.values(data.pools).flat();}
function getItemById(id){return getAllItems().find(i=>i.id===id);}
function countInCart(itemId){return cart.filter(l=>l.itemId===itemId).length;}
function lineTotal(line){const it=getItemById(line.itemId);return(it?it.price:0)+line.supps.reduce((s,x)=>s+x.price,0);}
function cartTotal(){return cart.reduce((s,l)=>s+lineTotal(l),0);}
function closeModal(id){
  const el=document.getElementById(id);
  el.classList.add("closing");
  setTimeout(()=>{el.classList.add("hidden");el.classList.remove("closing");},280);
}
function openModal(id){
  const el=document.getElementById(id);
  el.classList.remove("hidden");
  requestAnimationFrame(()=>el.classList.add("open"));
}

function toggleView(v){
  if(currentView===v){currentView="menu";}else{currentView=v;}
  renderAll();
}

function setTab(k){
  if(k===activeTab)return;
  activeTab=k;
  animateMenuChange();
  renderMenu();
}

function animateMenuChange(){
  const el=document.getElementById("menu-items");
  el.style.opacity="0";el.style.transform="translateY(8px)";
  setTimeout(()=>{el.style.opacity="";el.style.transform="";},10);
}

function addToCart(itemId,el){
  cart.push({lineKey:uid(),itemId,menuKey:activeTab,sauceText:"",supps:[],garnitures:[]});
  if(el){
    el.classList.add("pop");
    setTimeout(()=>el.classList.remove("pop"),300);
  }
  renderMenu();
  animateCartIn();
}

function animateCartIn(){
  const badge=document.getElementById("cart-fab-count");
  if(badge){badge.classList.add("bump");setTimeout(()=>badge.classList.remove("bump"),300);}
}

function removeLine(lk){
  cart=cart.filter(l=>l.lineKey!==lk);
  renderMenu();
}

function updateSauce(lk,val){const l=cart.find(x=>x.lineKey===lk);if(l)l.sauceText=val;}

function toggleSupp(lk,sid){
  const line=cart.find(x=>x.lineKey===lk);if(!line)return;
  const s=(data.supplements[data.menus[activeTab].extrasKey]||[]).find(x=>x.id===sid);if(!s)return;
  const has=line.supps.find(x=>x.id===sid);
  line.supps=has?line.supps.filter(x=>x.id!==sid):[...line.supps,s];
  renderCartLines();
  updateTotal();
}

function toggleGarni(lk,g){
  const line=cart.find(x=>x.lineKey===lk);if(!line)return;
  line.garnitures=line.garnitures.includes(g)?line.garnitures.filter(x=>x!==g):[...line.garnitures,g];
  renderCartLines();
}

function syncSauces(){
  cart.forEach(line=>{
    const inp=document.querySelector(`input[data-linekey="${line.lineKey}"]`);
    if(inp)line.sauceText=inp.value;
  });
}

function placeOrder(paid,givenAmount){
  if(!cart.length)return;
  syncSauces();
  const nameEl=document.getElementById("order-name-input");
  const clientName=nameEl?nameEl.value.trim():"";
  const lines=cart.map(l=>({...l,itemName:getItemById(l.itemId)?.name||"?",unitTotal:lineTotal(l),isMenu:MENU_KEYS.includes(l.menuKey)}));
  orders.unshift({id:orderCounter++,clientName,lines,total:cartTotal(),paid,givenAmount:paid?givenAmount:0,retrieved:false,time:new Date()});
  saveOrders();
  cart=[];if(nameEl)nameEl.value="";
  closeModal("modal-cart");
  currentView="journal";
  renderAll();
}

function toggleRetrieved(id){const o=orders.find(x=>x.id===id);if(o){o.retrieved=!o.retrieved;saveOrders();renderJournal();}}
function deleteOrder(id){if(!confirm("Supprimer ?"))return;orders=orders.filter(o=>o.id!==id);saveOrders();renderJournal();}
function openReset(){document.getElementById("modal-sub").textContent=`Les ${orders.length} commande(s) seront supprimées définitivement.`;openModal("modal-reset");}
function resetJournal(){orders=[];orderCounter=1;saveOrders();closeModal("modal-reset");renderJournal();}

function shareJournal(){
  const paye=orders.filter(o=>o.paid),attente=orders.filter(o=>!o.paid),nonRecup=orders.filter(o=>!o.retrieved),now=new Date();
  const txt=["🧾 JOURNAL DE CAISSE",`📅 ${fd(now)} ${ft(now)}`,"","📊 BILAN",
    `• ${orders.length} commande(s) · Total : ${fp(orders.reduce((s,o)=>s+o.total,0))}`,
    `• ✅ Payé : ${paye.length} · ${fp(paye.reduce((s,o)=>s+o.total,0))}`,
    `• ⏳ Impayé : ${attente.length} · ${fp(attente.reduce((s,o)=>s+o.total,0))}`,
    `• 🟡 À récupérer : ${nonRecup.length}`,"","📋 DÉTAIL",
    ...orders.map(o=>`${o.clientName?"["+o.clientName+"] ":""}#${String(o.id).padStart(3,"0")} ${o.paid?"✅":"⏳"} ${ft(o.time)} — ${fp(o.total)}\n`+
      o.lines.map(l=>`  · ${l.itemName}`+(l.garnitures&&l.garnitures.length?` (${l.garnitures.join(", ")})`:"")+(l.sauceText?` [${l.sauceText}]`:"")+"  "+fp(l.unitTotal)).join("\n")
    )].join("\n");
  if(navigator.share){navigator.share({title:"Journal de caisse",text:txt}).catch(()=>{});}
  else{navigator.clipboard?.writeText(txt).then(()=>alert("Copié !")).catch(()=>prompt("Texte :",txt));}
}
