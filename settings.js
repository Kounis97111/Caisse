/* settings.js */
function renderSettings(){
  const el=document.getElementById("settings-content");
  let html=`<div class="settings-hero">
    <div class="settings-hero-icon">⚙️</div>
    <div class="settings-hero-title">Paramètres</div>
    <div class="settings-hero-sub">Personnalisez votre caisse</div>
  </div>`;

  html+=sSection("🗂 Catégories","sec-menus",`
    <div class="sync-note">✓ Sauvegarde automatique</div>
    ${Object.entries(data.menus).map(([mk,m])=>`
      <div class="srow">
        <input class="si" value="${esc(m.label)}" oninput="settingUpdateMenu('${mk}','label',this.value)" placeholder="Label"/>
        <input class="si si-color" type="color" value="${m.color}" oninput="settingUpdateMenu('${mk}','color',this.value)" title="Couleur"/>
      </div>`).join("")}`);

  Object.entries(data.pools).forEach(([pk,pool])=>{
    html+=sSection(`🍽 ${poolLabel(pk)}`,"sec-pool-"+pk,`
      ${pool.map((item,idx)=>`
        <div class="srow">
          <input class="si" value="${esc(item.name)}" oninput="settingUpdateItem('${pk}',${idx},'name',this.value)" placeholder="Nom article"/>
          <input class="si si-sm" type="number" step="0.1" min="0" value="${item.price}" oninput="settingUpdateItem('${pk}',${idx},'price',parseFloat(this.value)||0)" placeholder="€"/>
          <button class="sdel" onclick="settingDeleteItem('${pk}',${idx})">✕</button>
        </div>`).join("")}
      <button class="sadd" onclick="settingAddItem('${pk}')">＋ Ajouter un article</button>`);
  });

  Object.entries(data.supplements).forEach(([sk,supps])=>{
    if(!supps.length&&sk==="boisson")return;
    html+=sSection(`➕ Suppléments · ${sk}`,"sec-supp-"+sk,`
      ${supps.map((s,idx)=>`
        <div class="srow">
          <input class="si" value="${esc(s.name)}" oninput="settingUpdateSupp('${sk}',${idx},'name',this.value)" placeholder="Nom"/>
          <input class="si si-sm" type="number" step="0.1" min="0" value="${s.price}" oninput="settingUpdateSupp('${sk}',${idx},'price',parseFloat(this.value)||0)" placeholder="€"/>
          <button class="sdel" onclick="settingDeleteSupp('${sk}',${idx})">✕</button>
        </div>`).join("")}
      <button class="sadd" onclick="settingAddSupp('${sk}')">＋ Ajouter un supplément</button>`);
  });

  el.innerHTML=html;
  el.querySelectorAll(".sshead").forEach(h=>{
    h.addEventListener("click",()=>{
      const sec=h.closest(".ssection");
      const wasOpen=sec.classList.contains("open");
      document.querySelectorAll(".ssection.open").forEach(s=>s.classList.remove("open"));
      if(!wasOpen)sec.classList.add("open");
    });
  });
}

function sSection(title,id,body){
  return`<div class="ssection" id="${id}">
    <div class="sshead">
      <span>${title}</span>
      <svg class="sarrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
    </div>
    <div class="ssbody">${body}</div>
  </div>`;
}
function poolLabel(pk){return{burger:"Burgers (Menu)",burgerS:"Burgers (Seul)",wrap:"Wraps (Menu)",wrapS:"Wraps (Seul)",snack:"Snacks",boisson:"Boissons"}[pk]||pk;}
function settingUpdateMenu(mk,key,val){if(data.menus[mk]){data.menus[mk][key]=val;saveData();}}
function settingUpdateItem(pk,idx,key,val){if(data.pools[pk]&&data.pools[pk][idx]){data.pools[pk][idx][key]=val;saveData();}}
function settingDeleteItem(pk,idx){if(!data.pools[pk])return;data.pools[pk].splice(idx,1);saveData();renderSettings();}
function settingAddItem(pk){if(!data.pools[pk])return;data.pools[pk].push({id:uid(),name:"Nouvel article",price:0});saveData();renderSettings();document.getElementById("sec-pool-"+pk)?.classList.add("open");}
function settingUpdateSupp(sk,idx,key,val){if(data.supplements[sk]&&data.supplements[sk][idx]){data.supplements[sk][idx][key]=val;saveData();}}
function settingDeleteSupp(sk,idx){if(!data.supplements[sk])return;data.supplements[sk].splice(idx,1);saveData();renderSettings();}
function settingAddSupp(sk){if(!data.supplements[sk])return;data.supplements[sk].push({id:uid(),name:"Nouveau supplément",price:0});saveData();renderSettings();document.getElementById("sec-supp-"+sk)?.classList.add("open");}
