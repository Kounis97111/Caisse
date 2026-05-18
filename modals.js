/* modals.js */
let ticketOrderId=null;

function openTicket(id){
  ticketOrderId=id;
  const o=orders.find(x=>x.id===id);if(!o)return;
  const groups=[];
  o.lines.forEach(l=>{
    const key=l.itemName+(l.sauceText||"")+(l.garnitures||[]).join("")+(l.supps||[]).map(s=>s.id).join("");
    const ex=groups.find(g=>g.key===key);
    if(ex){ex.qty++;ex.subtotal+=l.unitTotal;}
    else groups.push({key,name:l.itemName,isMenu:l.isMenu,sauceText:l.sauceText,garnitures:l.garnitures||[],supps:l.supps||[],qty:1,unitTotal:l.unitTotal,subtotal:l.unitTotal});
  });
  const change=o.paid&&o.givenAmount>0?o.givenAmount-o.total:null;
  const linesHtml=groups.map(g=>`
    <div class="tkt-line">
      <span class="tkt-name">${g.qty>1?g.qty+"× ":""}${g.isMenu?"[M] ":""}${g.name}</span>
      <span class="tkt-price">${fp(g.subtotal)}</span>
    </div>
    ${g.garnitures.length||g.sauceText||g.supps.length?`<div class="tkt-detail">${[g.garnitures.join(", "),g.sauceText,...g.supps.map(s=>s.name)].filter(Boolean).join(" · ")}</div>`:""}
  `).join("");
  document.getElementById("ticket-content").innerHTML=`
    <div class="ticket">
      <div class="tkt-head">
        <div class="tkt-shop">MA CAISSE</div>
        <div class="tkt-meta">${fd(o.time)} à ${ft(o.time)}</div>
        <div class="tkt-meta">Commande #${String(o.id).padStart(3,"0")}</div>
        ${o.clientName?`<div class="tkt-client">${o.clientName}</div>`:""}
      </div>
      <div class="tkt-body">${linesHtml}</div>
      <div class="tkt-sep"></div>
      <div class="tkt-total"><span>TOTAL</span><span>${fp(o.total)}</span></div>
      ${o.paid&&o.givenAmount>0?`
        <div class="tkt-given"><span>Donné</span><span>${fp(o.givenAmount)}</span></div>
        <div class="tkt-change"><span>Rendu</span><span>${fp(Math.max(0,change))}</span></div>`:""}
      <div class="tkt-foot">${o.paid?"✅ Payé":"⏳ En attente de paiement"}<br/>Merci de votre visite !</div>
    </div>`;
  openModal("modal-ticket");
}

function printTicket(){
  const content=document.getElementById("ticket-content").innerHTML;
  const win=window.open("","_blank");
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Ticket</title>
    <style>body{font-family:monospace;font-size:12px;padding:16px;max-width:300px;margin:0 auto}
    .ticket{}.tkt-head{text-align:center;border-bottom:1px dashed #ccc;padding-bottom:10px;margin-bottom:10px}
    .tkt-shop{font-size:16px;font-weight:700;letter-spacing:3px}.tkt-meta,.tkt-client{font-size:11px;color:#666;margin-top:2px}
    .tkt-line{display:flex;justify-content:space-between;padding:2px 0}
    .tkt-name{flex:1}.tkt-price{font-weight:700;white-space:nowrap}
    .tkt-detail{font-size:10px;color:#888;padding:0 0 4px 12px}
    .tkt-sep{border-top:1px dashed #ccc;margin:8px 0}
    .tkt-total{display:flex;justify-content:space-between;font-size:14px;font-weight:700;padding:4px 0}
    .tkt-given{display:flex;justify-content:space-between;font-size:12px;color:#666;padding:2px 0}
    .tkt-change{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:#1a7a1a;padding:2px 0}
    .tkt-foot{text-align:center;border-top:1px dashed #ccc;padding-top:8px;margin-top:8px;font-size:10px;color:#999}
    </style></head><body>${content}</body></html>`);
  win.document.close();win.focus();
  setTimeout(()=>{win.print();win.close();},300);
}

/* EDIT */
let editOrderId=null,editCart=[];
function openEdit(id){
  editOrderId=id;
  const o=orders.find(x=>x.id===id);if(!o)return;
  editCart=o.lines.map(l=>({...l,supps:[...(l.supps||[])],garnitures:[...(l.garnitures||[])]}));
  renderEditModal();
  openModal("modal-edit");
}
function renderEditModal(){
  const o=orders.find(x=>x.id===editOrderId);if(!o)return;
  let html="";
  editCart.forEach((line,idx)=>{
    const it=getItemById(line.itemId);
    const menuDef=data.menus[line.menuKey]||{};
    const supps=data.supplements[menuDef.extrasKey||"burger"]||[];
    const noGarni=menuDef.extrasKey==="boisson";
    const ac=menuDef.color||"#FF6B35";
    const selSupps=supps.map(s=>`<button class="chip${line.supps.find(x=>x.id===s.id)?" on":""}" onclick="editToggleSupp(${idx},'${s.id}')" style="--pill-color:${ac}">${esc(s.name)} <span class="chip-price">+${fp(s.price)}</span></button>`).join("");
    const selGarni=GARNITURES.map(g=>`<button class="chip${line.garnitures.includes(g)?" on":""}" onclick="editToggleGarni(${idx},'${g}')" style="--pill-color:${ac}">${g}</button>`).join("");
    html+=`<div class="edit-line">
      <div class="edit-line-head"><span class="edit-line-name">${esc(it?it.name:line.itemName)}</span><span class="edit-line-price">${fp(line.unitTotal)}</span></div>
      ${!noGarni?`<input class="cart-sauce" placeholder="🥫 Sauces…" value="${esc(line.sauceText||"")}" oninput="editUpdateSauce(${idx},this.value)"/>
        <div class="chips-group"><div class="chips-label">Garnitures</div><div class="chips-row">${selGarni}</div></div>`:""}
      ${supps.length?`<div class="chips-group"><div class="chips-label">Suppléments</div><div class="chips-row">${selSupps}</div></div>`:""}
    </div>`;
  });
  document.getElementById("edit-content").innerHTML=html||`<div class="empty-state"><div class="empty-sub">Aucun article</div></div>`;
}
function editToggleSupp(idx,sid){
  const line=editCart[idx];if(!line)return;
  const menuDef=data.menus[line.menuKey]||{};
  const s=(data.supplements[menuDef.extrasKey||"burger"]||[]).find(x=>x.id===sid);if(!s)return;
  const has=line.supps.find(x=>x.id===sid);
  line.supps=has?line.supps.filter(x=>x.id!==sid):[...line.supps,s];
  line.unitTotal=(getItemById(line.itemId)?.price||0)+line.supps.reduce((a,x)=>a+x.price,0);
  renderEditModal();
}
function editToggleGarni(idx,g){
  const line=editCart[idx];if(!line)return;
  line.garnitures=line.garnitures.includes(g)?line.garnitures.filter(x=>x!==g):[...line.garnitures,g];
  renderEditModal();
}
function editUpdateSauce(idx,val){if(editCart[idx])editCart[idx].sauceText=val;}
function saveEditOrder(){
  const o=orders.find(x=>x.id===editOrderId);if(!o)return;
  o.lines=editCart;o.total=editCart.reduce((s,l)=>s+l.unitTotal,0);
  saveOrders();closeModal("modal-edit");renderJournal();
}

/* CALC */
let calcOrderId=null,calcFromMenu=false,calcDue=0,calcInput="0";
function openCalc(orderId,fromMenu){
  calcOrderId=orderId;calcFromMenu=fromMenu;calcInput="0";
  calcDue=fromMenu?cartTotal():(orders.find(x=>x.id===orderId)?.total||0);
  document.getElementById("calc-due").textContent=fp(calcDue);
  document.getElementById("calc-display").textContent="0";
  document.getElementById("calc-change-wrap").innerHTML="";
  openModal("modal-calc");
}
function calcKey(k){
  if(k==="del"){calcInput=calcInput.length>1?calcInput.slice(0,-1):"0";}
  else if(k==="."){if(!calcInput.includes("."))calcInput+="."}
  else{calcInput=calcInput==="0"?k:calcInput+k;}
  document.getElementById("calc-display").textContent=calcInput;
  updateCalcChange();
}
function calcAppoint(){calcInput=calcDue.toFixed(2);document.getElementById("calc-display").textContent=calcInput;updateCalcChange();}
function updateCalcChange(){
  const given=parseFloat(calcInput)||0;const change=given-calcDue;
  const wrap=document.getElementById("calc-change-wrap");
  if(!given){wrap.innerHTML="";return;}
  const pos=change>=0;
  wrap.innerHTML=`<div class="calc-change ${pos?"pos":"neg"}">
    <div class="calc-change-lbl">${pos?"Rendu monnaie":"Manquant"}</div>
    <div class="calc-change-amt">${fp(Math.abs(change))}</div>
  </div>`;
}
function calcConfirm(){
  const given=parseFloat(calcInput)||0;
  closeModal("modal-calc");
  if(calcFromMenu){placeOrder(true,given);}
  else{const o=orders.find(x=>x.id===calcOrderId);if(o){o.paid=true;o.givenAmount=given;saveOrders();renderJournal();}}
}
