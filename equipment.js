(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const slots=[['weapon','武器','⚔️'],['head','頭','🪖'],['body','胴','🛡️'],['arms','腕','🧤'],['legs','脚','🥾'],['accessory','装飾品','📿']];
const recipes=[
{id:'branch_fang',name:'枝牙の短剣',slot:'weapon',emoji:'🗡️',rarity:'一般',atk:3,def:0,description:'森の獣牙と古木を組み合わせた初心者向けの短剣。',materials:{'樹脂・古木片':5,'森林ウサギの討伐素材':2}},
{id:'moss_helm',name:'苔角の兜',slot:'head',emoji:'🪖',rarity:'一般',atk:0,def:2,description:'苔角トカゲの硬い角を加工した頭防具。',materials:{'霧露草・湿原泥':5,'苔角トカゲの討伐素材':2}},
{id:'boar_armor',name:'巨猪の革鎧',slot:'body',emoji:'🥋',rarity:'希少',atk:0,def:5,description:'巨大イノシシの素材を重ねた頑丈な胴鎧。',materials:{'赤鉄鉱・岩甲殻':6,'巨大イノシシの討伐素材':3}},
{id:'hound_gauntlet',name:'猟犬の手甲',slot:'arms',emoji:'🧤',rarity:'希少',atk:1,def:2,description:'猟犬の素材で作られた軽量の手甲。',materials:{'樹脂・古木片':4,'森の猟犬の討伐素材':2}},
{id:'frost_greaves',name:'白霜の脚甲',slot:'legs',emoji:'🥾',rarity:'希少',atk:0,def:3,description:'白霜山脈の氷晶を編み込んだ脚防具。',materials:{'氷晶・白獣毛':5,'森の猟犬の討伐素材':3}},
{id:'star_talisman',name:'星砂の護符',slot:'accessory',emoji:'📿',rarity:'レア',atk:2,def:2,description:'星降る高原の夜光石が淡く輝く護符。',materials:{'星砂・夜光石':5,'翠眼の梟竜の討伐素材':2}},
{id:'relic_ring',name:'古代遺跡の指輪',slot:'accessory',emoji:'💍',rarity:'レア',atk:3,def:3,description:'忘却遺跡の文字が刻まれた古い指輪。',materials:{'古代文字片・遺物片':8,'古代角獣の討伐素材':3}},
{id:'guardian_crown',name:'守護獣の冠',slot:'head',emoji:'👑',rarity:'超レア',atk:1,def:8,description:'森の守護獣の力を宿す重厚な冠。',materials:{'深緑核・影樹皮':8,'森の守護獣の討伐素材':2}},
{id:'ancient_king_blade',name:'樹海の古王剣',slot:'weapon',emoji:'⚔️',rarity:'伝説',atk:14,def:2,description:'樹海の古王の素材から鍛えた伝説の大剣。',materials:{'深緑核・影樹皮':12,'樹海の古王の討伐素材':1}}
];
const rarityClass={'一般':'common','希少':'uncommon','レア':'rare','超レア':'epic','伝説':'legendary'};
function normalize(s){if(!Array.isArray(s.gearInventory))s.gearInventory=[];if(!s.gearEquipped||typeof s.gearEquipped!=='object')s.gearEquipped={};if(!s.materials)s.materials={};return s}
function write(s){localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))}
function equippedItem(s,slot){const id=s.gearEquipped[slot];return s.gearInventory.find(item=>item.uid===id)||null}
function totals(s){let atk=5,def=2,count=0;slots.forEach(([id])=>{const item=equippedItem(s,id);if(item){atk+=Number(item.atk)||0;def+=Number(item.def)||0;count++}});return{atk,def,count,power:atk*2+def*3}}
function materialCheck(s,recipe){return Object.entries(recipe.materials).every(([name,amount])=>(Number(s.materials[name])||0)>=amount)}
function renderSlots(s){
 const box=$('#gearSlots');box.replaceChildren();
 slots.forEach(([id,label,emoji])=>{
  const item=equippedItem(s,id),card=document.createElement('article');card.className='gear-slot-card'+(item?' filled':'');
  const icon=document.createElement('div');icon.className='gear-slot-icon';icon.textContent=item?item.emoji:emoji;
  const info=document.createElement('div');info.className='gear-slot-info';
  const slot=document.createElement('small');slot.textContent=label;
  const name=document.createElement('b');name.textContent=item?item.name:'未装備';
  const stat=document.createElement('span');stat.textContent=item?'攻撃 +'+(item.atk||0)+' ／ 防御 +'+(item.def||0):'装備を製作してセットしよう';
  info.append(slot,name,stat);card.append(icon,info);
  if(item){const btn=document.createElement('button');btn.className='secondary';btn.type='button';btn.textContent='外す';btn.addEventListener('click',()=>{const current=normalize(read());delete current.gearEquipped[id];write(current);render()});card.appendChild(btn)}
  box.appendChild(card);
 });
}
function renderRecipes(s){
 const box=$('#gearRecipes');box.replaceChildren();
 recipes.forEach(recipe=>{
  const can=materialCheck(s,recipe),card=document.createElement('article');card.className='recipe-card';
  const head=document.createElement('div');head.className='recipe-head';
  const icon=document.createElement('span');icon.className='recipe-icon';icon.textContent=recipe.emoji;
  const titleWrap=document.createElement('div');titleWrap.className='recipe-title';
  const name=document.createElement('b');name.textContent=recipe.name;
  const meta=document.createElement('small');meta.textContent=slots.find(x=>x[0]===recipe.slot)[1]+'装備';
  titleWrap.append(name,meta);const badge=document.createElement('span');badge.className='rarity-tag '+(rarityClass[recipe.rarity]||'');badge.textContent=recipe.rarity;
  head.append(icon,titleWrap,badge);
  const desc=document.createElement('p');desc.className='muted recipe-desc';desc.textContent=recipe.description;
  const stats=document.createElement('div');stats.className='recipe-stats';stats.textContent='攻撃力 +'+recipe.atk+'　防御力 +'+recipe.def;
  const mats=document.createElement('div');mats.className='recipe-materials';
  Object.entries(recipe.materials).forEach(([material,amount])=>{
   const have=Number(s.materials[material])||0,ok=have>=amount,line=document.createElement('div');
   line.className=ok?'material-ok':'material-short';
   const label=document.createElement('span');label.textContent=material;
   const count=document.createElement('b');count.textContent=have+' / '+amount;
   line.append(label,count);mats.appendChild(line);
  });
  const btn=document.createElement('button');btn.className='primary craft-button';btn.type='button';btn.disabled=!can;btn.textContent=can?'製作する':'素材が足りない';
  btn.addEventListener('click',()=>craft(recipe.id));
  card.append(head,desc,stats,mats,btn);box.appendChild(card);
 });
}
function renderInventory(s){
 const box=$('#gearInventory');box.replaceChildren();
 $('#gearInventoryCount').textContent=s.gearInventory.length+' 個';
 if(!s.gearInventory.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='まだ装備品はありません。工房で最初の装備を作ろう。';box.appendChild(empty);return}
 s.gearInventory.slice().reverse().forEach(item=>{
  const card=document.createElement('article');card.className='inventory-gear-card';
  const main=document.createElement('div');main.className='inventory-gear-main';
  const icon=document.createElement('span');icon.className='recipe-icon';icon.textContent=item.emoji;
  const text=document.createElement('div');const name=document.createElement('b');name.textContent=item.name;
  const details=document.createElement('small');details.textContent=item.rarity+' ／ '+slots.find(x=>x[0]===item.slot)[1]+' ／ 攻撃 +'+item.atk+'・防御 +'+item.def;
  text.append(name,details);main.append(icon,text);card.appendChild(main);
  const active=s.gearEquipped[item.slot]===item.uid;
  const btn=document.createElement('button');btn.className=active?'secondary':'primary';btn.type='button';btn.textContent=active?'装備中':'装備する';btn.disabled=active;
  btn.addEventListener('click',()=>equip(item.uid));card.appendChild(btn);box.appendChild(card);
 });
}
function render(){
 const s=normalize(read()),t=totals(s);
 $('#gearAttack').textContent=t.atk;$('#gearDefense').textContent=t.def;$('#gearCount').textContent=t.count+' / 6';$('#gearPower').textContent=t.power;
 renderSlots(s);renderRecipes(s);renderInventory(s);
}
function craft(id){
 const recipe=recipes.find(x=>x.id===id);if(!recipe)return;
 const s=normalize(read());if(!materialCheck(s,recipe)){render();return}
 Object.entries(recipe.materials).forEach(([name,amount])=>{s.materials[name]-=amount;if(s.materials[name]<=0)delete s.materials[name]});
 const item={uid:id+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),recipeId:id,name:recipe.name,slot:recipe.slot,emoji:recipe.emoji,rarity:recipe.rarity,atk:recipe.atk,def:recipe.def,craftedAt:new Date().toISOString()};
 s.gearInventory.push(item);write(s);render();
}
function equip(uid){
 const s=normalize(read()),item=s.gearInventory.find(x=>x.uid===uid);if(!item)return;
 s.gearEquipped[item.slot]=uid;write(s);render();
}
window.addEventListener('lifequest-state-updated',render);
render();
})();