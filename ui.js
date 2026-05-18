/* ui.js */
function renderAll(){
  ["menu","journal","settings"].forEach(v=>{
    const el=document.getElementById(v+"-view");
    el.classList.toggle("active",currentView===v);
  });
  // Nav tab indicators
  document.querySelectorAll(".nav-tab").forEach(t=>{
    t.classList.toggle("active",t.dataset.view===currentView||
      (t.dataset.view==="menu"&&currentView==="menu"));
  });
  const jc=document.getElementById("nav-journal-count");
  if(jc)jc.textContent=orders.length||"";

  if(currentView==="menu")renderMenu();
  if(currentView==="journal")renderJournal();
  if(currentView==="settings")renderSettings();
}

/* ── MENU ── */
function renderMenu(){
  const menu=data.menus[activeTab],ac=menu.color;
  document.documentElement.style.setProperty("--accent",ac);
  document.documentElement.style.setProperty("--accent-rgb",hexToRgb(ac));

  // Category pills
  document.getElementById("cat-pills").innerHTML=Object.entries(data.menus).map(([k,m])=>`
    <button class="cat-pill${k===activeTab?" active":""}" onclick="setTab('${k}')" style="${k===activeTab?`--pill-color:${m.color}`:``}">
      <span class="cat-pill-dot" style="background:${m.color}"></span>
      ${esc(m.label)}
    </button>`).join("");

  const items=getPoolItems(activeTab);
  document.getElementById("menu-items").innerHTML=`
    <div class="section-header">
      <span class="section-title">${esc(menu.label)}</span>
      <span class="section-sub">${esc(menu.include)}</span>
    </div>
    <div class="items-grid">
      ${items.map(item=>{
        const qty=countInCart(item.id);
        return`<div class="item-card${qty>0?" in-cart":""}" onclick="addToCart('${item.id}',this)" role="button" tabindex="0">
          <div class="item-card-inner">
            <div class="item-emoji">${categoryEmoji(activeTab)}</div>
            <div class="item-info">
              <div class="item-name">${esc(item.name)}</div>
              <div class="item-include">${esc(menu.include)}</div>
            </div>
            <div class="item-right">
              <div class="item-price" style="color:${ac}">${fp(item.price)}</div>
              ${qty>0?`<div class="item-qty-badge" style="background:${ac}">${qty}</div>`:`<div class="item-add-icon">+</div>`}
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>`;

  // FAB cart button
  const fab=document.getElementById("cart-fab");
  if(cart.length){
    fab.style.display="flex";
    document.getElementById("cart-fab-count").textContent=cart.length;
    document.getElementById("cart-fab-total").textContent=fp(cartTotal());
  } else {
    fab.style.display="none";
  }
}

function renderCartLines(){
  const menu=data.menus[activeTab]||data.menus[Object.keys(data.menus)[0]];
  const ac=menu.color;
  const supps=data.supplements[menu.extrasKey]||[];
  document.getElementById("cart-lines").innerHTML=cart.map(line=>{
    const it=getItemById(line.itemId);if(!it)return"";
    const noGarni=menu.extrasKey==="boisson";
    const selSupps=supps.map(s=>`
      <button class="chip${line.supps.find(x=>x.id===s.id)?" on":""}" onclick="toggleSupp('${line.lineKey}','${s.id}')">
        ${esc(s.name)} <span class="chip-price">+${fp(s.price)}</span>
      </button>`).join("");
    const selGarni=GARNITURES.map(g=>`
      <button class="chip${line.garnitures.includes(g)?" on":""}" onclick="toggleGarni('${line.lineKey}','${g}')">${g}</button>`
    ).join("");
    return`<div class="cart-line" data-key="${line.lineKey}">
      <div class="cart-line-top">
        <div class="cart-line-name">${esc(it.name)}</div>
        <div class="cart-line-right">
          <span class="cart-line-price">${fp(lineTotal(line))}</span>
          <button class="cart-line-del" onclick="removeLine('${line.lineKey}')" aria-label="Supprimer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
      ${!noGarni?`
        <input class="cart-sauce" data-linekey="${line.lineKey}" placeholder="🥫 Sauces…" value="${esc(line.sauceText)}" oninput="updateSauce('${line.lineKey}',this.value)"/>
        <div class="chips-group">
          <div class="chips-label">Garnitures</div>
          <div class="chips-row">${selGarni}</div>
        </div>`:""}
      ${supps.length?`<div class="chips-group">
        <div class="chips-label">Suppléments</div>
        <div class="chips-row">${selSupps}</div>
      </div>`:""}
    </div>`;
  }).join("");
  updateTotal();
}

function updateTotal(){
  const t=document.getElementById("cart-total-val");
  const c=document.getElementById("cart-count-val");
  if(t)t.textContent=fp(cartTotal());
  if(c)c.textContent=cart.length+" article"+(cart.length>1?"s":"");
}

function openCartModal(){
  renderCartLines();
  openModal("modal-cart");
}

/* ── JOURNAL ── */
function renderJournal(){
  const el=document.getElementById("journal-content");
  const totalCA=orders.reduce((s,o)=>s+o.total,0);
  const paye=orders.filter(o=>o.paid),attente=orders.filter(o=>!o.paid);
  const nonRecup=orders.filter(o=>!o.retrieved),recup=orders.filter(o=>o.retrieved);

  let html="";
  if(orders.length){
    html+=`<div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-val">${orders.length}</div>
        <div class="kpi-lbl">Commandes</div>
      </div>
      <div class="kpi-card accent">
        <div class="kpi-val">${fp(totalCA)}</div>
        <div class="kpi-lbl">Chiffre d'affaires</div>
      </div>
      <div class="kpi-card green">
        <div class="kpi-val">${fp(paye.reduce((s,o)=>s+o.total,0))}</div>
        <div class="kpi-lbl">✅ Payé (${paye.length})</div>
      </div>
      <div class="kpi-card red">
        <div class="kpi-val">${fp(attente.reduce((s,o)=>s+o.total,0))}</div>
        <div class="kpi-lbl">⏳ En attente (${attente.length})</div>
      </div>
    </div>
    <div class="journal-actions">
      <button class="jact-btn blue" onclick="shareJournal()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
        Partager
      </button>
      <button class="jact-btn red" onclick="openReset()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>
        Réinitialiser
      </button>
    </div>`;
  }

  html+=`<div class="section-label">Commandes</div>`;
  if(!orders.length){
    html+=`<div class="empty-state">
      <div class="empty-icon">📋</div>
      <div class="empty-title">Aucune commande</div>
      <div class="empty-sub">Les commandes apparaîtront ici</div>
    </div>`;
  } else {
    const sorted=[...orders.filter(o=>!o.retrieved),...orders.filter(o=>o.retrieved)];
    html+=sorted.map(o=>{
      const done=o.retrieved;
      const linesHtml=o.lines.map(l=>`<div class="jline">
        ${l.isMenu?`<span class="jline-badge">menu</span>`:""}
        <span>${esc(l.itemName)}</span>
        ${l.garnitures&&l.garnitures.length?`<span class="jline-garni">${esc(l.garnitures.join(", "))}</span>`:""}
        ${l.sauceText?`<span class="jline-sauce">${esc(l.sauceText)}</span>`:""}
        <span class="jline-price">${fp(l.unitTotal)}</span>
      </div>`).join("");
      return`<div class="jcard${done?" done":""}">
        <div class="jcard-side">
          <button class="jbtn pay-btn ${o.paid?"paid":"unpaid"}" onclick="openCalc(${o.id},false)" title="Paiement">
            ${o.paid?`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`:`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`}
          </button>
          <button class="jbtn ret-btn ${o.retrieved?"ret":"noret"}" onclick="toggleRetrieved(${o.id})" title="Récupéré">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
          </button>
          <button class="jbtn tck-btn" onclick="openTicket(${o.id})" title="Ticket">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </button>
          <button class="jbtn edt-btn" onclick="openEdit(${o.id})" title="Modifier">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </div>
        <div class="jcard-body">
          <div class="jcard-head">
            <div>
              ${o.clientName?`<div class="jcard-client">👤 ${esc(o.clientName)}</div>`:""}
              <div class="jcard-id">#${String(o.id).padStart(3,"0")} · ${fd(o.time)} ${ft(o.time)}</div>
            </div>
            <div class="jcard-head-right">
              <span class="jstatus ${o.paid?"paid":"unpaid"}">${o.paid?"Payé":"Impayé"}</span>
              <button class="jdel" onclick="deleteOrder(${o.id})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
          <div class="jcard-lines">${linesHtml}</div>
          <div class="jcard-foot">
            <span class="jcard-total">${fp(o.total)}</span>
            ${!o.retrieved?`<span class="jcard-tag pending">À récupérer</span>`:`<span class="jcard-tag done">Récupéré</span>`}
          </div>
        </div>
      </div>`;
    }).join("");
  }
  el.innerHTML=html;
}

function hexToRgb(hex){
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return`${r},${g},${b}`;
}
function categoryEmoji(k){
  const map={burger:"🍔",wrap:"🌯",petitFaim:"🍟",burgerSeul:"🍔",wrapSeul:"🌯",boissons:"🥤"};
  return map[k]||"🍽";
}
