(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const slots=[['weapon','武器','⚔️'],['head','頭','🪖'],['body','胴','🛡️'],['arms','腕','🧤'],['legs','脚','🥾'],['accessory','装飾品','📿']];
const recipes=[
{id:'branch_fang',name:'枝牙の短剣',slot:'weapon',emoji:'🗡️',element:'風',rarity:'一般',atk:3,def:0,description:'森の獣牙と古木を組み合わせた初心者向けの短剣。',materials:{'樹脂・古木片':5,'森林ウサギの討伐素材':2}},
{id:'moss_helm',name:'苔角の兜',slot:'head',emoji:'🪖',element:'地',rarity:'一般',atk:0,def:2,description:'苔角トカゲの硬い角を加工した頭防具。',materials:{'霧露草・湿原泥':5,'苔角トカゲの討伐素材':2}},
{id:'boar_armor',name:'巨猪の革鎧',slot:'body',emoji:'🥋',element:'地',rarity:'希少',atk:0,def:5,description:'巨大イノシシの素材を重ねた頑丈な胴鎧。',materials:{'赤鉄鉱・岩甲殻':6,'巨大イノシシの討伐素材':3}},
{id:'hound_gauntlet',name:'猟犬の手甲',slot:'arms',emoji:'🧤',element:'雷',rarity:'希少',atk:1,def:2,description:'猟犬の素材で作られた軽量の手甲。',materials:{'樹脂・古木片':4,'森の猟犬の討伐素材':2}},
{id:'frost_greaves',name:'白霜の脚甲',slot:'legs',emoji:'🥾',element:'氷',rarity:'希少',atk:0,def:3,description:'白霜山脈の氷晶を編み込んだ脚防具。',materials:{'氷晶・白獣毛':5,'森の猟犬の討伐素材':3}},
{id:'star_talisman',name:'星砂の護符',slot:'accessory',emoji:'📿',element:'光',rarity:'レア',atk:2,def:2,description:'星降る高原の夜光石が淡く輝く護符。',materials:{'星砂・夜光石':5,'翠眼の梟竜の討伐素材':2}},
{id:'relic_ring',name:'古代遺跡の指輪',slot:'accessory',emoji:'💍',element:'光',rarity:'レア',atk:3,def:3,description:'忘却遺跡の文字が刻まれた古い指輪。',materials:{'古代文字片・遺物片':8,'古代角獣の討伐素材':3}},
{id:'guardian_crown',name:'守護獣の冠',slot:'head',emoji:'👑',element:'地',rarity:'超レア',atk:1,def:8,description:'森の守護獣の力を宿す重厚な冠。',materials:{'深緑核・影樹皮':8,'森の守護獣の討伐素材':2}},
{id:'ancient_king_blade',name:'樹海の古王剣',slot:'weapon',emoji:'⚔️',element:'光',rarity:'伝説',atk:14,def:2,description:'樹海の古王の素材から鍛えた伝説の大剣。',materials:{'深緑核・影樹皮':12,'樹海の古王の討伐素材':1}},
{id:'ember_sabre',name:'焔のサーベル',slot:'weapon',emoji:'🔥',element:'炎',rarity:'レア',atk:8,def:0,description:'赤岩峡谷の鉱石に炎の魔力を宿した剣。氷属性の敵に強い。',materials:{'赤鉄鉱・岩甲殻':8,'巨大イノシシの討伐素材':4}},
{id:'storm_lance',name:'雷鳴の槍',slot:'weapon',emoji:'⚡',element:'雷',rarity:'レア',atk:7,def:1,description:'風紋珊瑚を導体にした雷属性の槍。水や飛竜に強い。',materials:{'潮貝・風紋珊瑚':6,'森の猟犬の討伐素材':3}},
{id:'frostbite_edge',name:'氷牙の刃',slot:'weapon',emoji:'❄️',element:'氷',rarity:'レア',atk:7,def:1,description:'白霜山脈の氷晶で鍛えた刃。地を這う獣に強い。',materials:{'氷晶・白獣毛':6,'翠眼の梟竜の討伐素材':2}},
{id:'venom_fang',name:'毒牙の短剣',slot:'weapon',emoji:'☠️',element:'毒',rarity:'超レア',atk:10,def:0,description:'湿原の毒草と古代角獣の牙を合わせた暗殺剣。',materials:{'霧露草・湿原泥':8,'古代角獣の討伐素材':2}},
{id:'rootbreaker_axe',name:'大地砕きの斧',slot:'weapon',emoji:'🪓',element:'地',rarity:'超レア',atk:11,def:2,description:'古代角獣の角と赤岩の鉱石を鍛えた重斧。地属性の破甲効果を宿す。',materials:{'赤鉄鉱・岩甲殻':10,'古代角獣の討伐素材':2}},
{id:'dusk_reaper',name:'宵闇の鎌',slot:'weapon',emoji:'🌑',element:'闇',rarity:'伝説',atk:13,def:1,description:'深淵樹海の影を刃に封じた伝説の鎌。呪印の力を宿す。',materials:{'深緑核・影樹皮':10,'樹海の古王の討伐素材':1}},
]; 
const rarityClass={'一般':'common','希少':'uncommon','レア':'rare','超レア':'epic','伝説':'legendary'};
const rarityFactor={'一般':1,'希少':1.2,'レア':1.4,'超レア':1.7,'伝説':2};
const breakthroughCosts=[
 {'古代文字片・遺物片':3,'古代角獣の討伐素材':2},
 {'深緑核・影樹皮':5,'森の守護獣の討伐素材':1}
];
const stageNames=['未突破','一段突破','二段突破'];
function normalize(s){if(!Array.isArray(s.gearInventory))s.gearInventory=[];if(!s.gearEquipped||typeof s.gearEquipped!=='object')s.gearEquipped={};if(!s.materials)s.materials={};s.gearInventory.forEach(item=>{if(item.enhanceLevel===undefined)item.enhanceLevel=0;if(item.breakthroughStage===undefined)item.breakthroughStage=0;if(item.element===undefined){const r=recipes.find(x=>x.id===item.recipeId);item.element=r?.element||null}});return s}
function write(s){localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))}
function equippedItem(s,slot){const id=s.gearEquipped[slot];return s.gearInventory.find(item=>item.uid===id)||null}
function itemStats(item){
 const level=Number(item.enhanceLevel)||0,stage=Number(item.breakthroughStage)||0;
 const baseAtk=Number(item.baseAtk??item.atk)||0,baseDef=Number(item.baseDef??item.def)||0;
 let atk=baseAtk,def=baseDef;
 if(item.slot==='weapon'){atk+=level*2+stage*2;def+=Math.floor(level/3)}
 else if(['head','body','arms','legs'].includes(item.slot)){def+=level*2+stage*2;atk+=Math.floor(level/3)}
 else{atk+=level+stage;def+=level+stage}
 return{atk,def,level,stage};
}
function maxLevel(item){return 3+(Number(item.breakthroughStage)||0)*2}
function totals(s){let atk=5,def=2,count=0;slots.forEach(([id])=>{const item=equippedItem(s,id);if(item){const st=itemStats(item);atk+=st.atk;def+=st.def;count++}});return{atk,def,count,power:atk*2+def*3}}
function materialCheck(s,cost){return Object.entries(cost).every(([name,amount])=>(Number(s.materials[name])||0)>=amount)}
function discountedCost(s,cost){const bonus=window.LQAvatar?.getBonuses(s)||{},discount=Math.min(2,Math.max(0,Number(bonus.craftDiscount)||0));return Object.fromEntries(Object.entries(cost).map(([name,amount])=>[name,Math.max(1,(Number(amount)||1)-discount)]))}
function costText(cost){return Object.entries(cost).map(([name,amount])=>name+' ×'+amount).join(' ／ ')}
function consume(s,cost){Object.entries(cost).forEach(([name,amount])=>{s.materials[name]=(Number(s.materials[name])||0)-amount;if(s.materials[name]<=0)delete s.materials[name]})}
function enhancementCost(item){
 const recipe=recipes.find(x=>x.id===item.recipeId);if(!recipe)return null;
 const entries=Object.keys(recipe.materials);if(entries.length<2)return null;
 const next=(Number(item.enhanceLevel)||0)+1,factor=rarityFactor[item.rarity]||1;
 return{[entries[0]]:Math.ceil((next+1)*factor),[entries[1]]:Math.ceil(next*factor)};
}
function equippedStageText(item){const st=itemStats(item);return '+'+st.level+' ／ '+stageNames[Math.min(st.stage,2)]}
function renderSlots(s){
 const box=$('#gearSlots');box.replaceChildren();
 slots.forEach(([id,label,emoji])=>{
  const item=equippedItem(s,id),card=document.createElement('article');card.className='gear-slot-card'+(item?' filled':'');
  const icon=document.createElement('div');icon.className='gear-slot-icon';icon.textContent=item?item.emoji:emoji;
  const info=document.createElement('div');info.className='gear-slot-info';
  const slot=document.createElement('small');slot.textContent=label;
  const name=document.createElement('b');name.textContent=item?item.name:'未装備';
  const stat=document.createElement('span');
  if(item){const st=itemStats(item);stat.textContent='攻撃 +'+st.atk+' ／ 防御 +'+st.def+' · '+equippedStageText(item)+(item.element?' · '+item.element+'属性':'')}
  else stat.textContent='装備を製作してセットしよう';
  info.append(slot,name,stat);card.append(icon,info);
  if(item){const btn=document.createElement('button');btn.className='secondary';btn.type='button';btn.textContent='外す';btn.addEventListener('click',()=>{const current=normalize(read());delete current.gearEquipped[id];write(current)});card.appendChild(btn)}
  box.appendChild(card);
 });
}
function renderRecipes(s){
 const box=$('#gearRecipes');box.replaceChildren();
 recipes.forEach(recipe=>{
  const costs=discountedCost(s,recipe.materials),can=materialCheck(s,costs),card=document.createElement('article');card.className='recipe-card';
  const head=document.createElement('div');head.className='recipe-head';
  const icon=document.createElement('span');icon.className='recipe-icon';icon.textContent=recipe.emoji;
  const titleWrap=document.createElement('div');titleWrap.className='recipe-title';
  const name=document.createElement('b');name.textContent=recipe.name;
  const meta=document.createElement('small');meta.textContent=slots.find(x=>x[0]===recipe.slot)[1]+'装備'+(recipe.element?' ／ '+recipe.element+'属性':' ／ 無属性');
  titleWrap.append(name,meta);const badge=document.createElement('span');badge.className='rarity-tag '+(rarityClass[recipe.rarity]||'');badge.textContent=recipe.rarity;
  head.append(icon,titleWrap,badge);
  const desc=document.createElement('p');desc.className='muted recipe-desc';desc.textContent=recipe.description;
  const stats=document.createElement('div');stats.className='recipe-stats';stats.textContent='攻撃力 +'+recipe.atk+'　防御力 +'+recipe.def;
  const mats=document.createElement('div');mats.className='recipe-materials';
  Object.entries(costs).forEach(([material,amount])=>{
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
  const text=document.createElement('div'),name=document.createElement('b'),details=document.createElement('small');
  const st=itemStats(item);name.textContent=item.name;
  details.textContent=item.rarity+' ／ '+(item.element?item.element+'属性 ／ ':'無属性 ／ ')+equippedStageText(item)+' ／ 攻撃 +'+st.atk+'・防御 +'+st.def;
  text.append(name,details);main.append(icon,text);card.appendChild(main);
  const actions=document.createElement('div');actions.className='gear-item-actions';
  const active=s.gearEquipped[item.slot]===item.uid;
  const equipBtn=document.createElement('button');equipBtn.className=active?'secondary':'primary';equipBtn.type='button';equipBtn.textContent=active?'装備中':'装備する';equipBtn.disabled=active;
  equipBtn.addEventListener('click',()=>equip(item.uid));actions.appendChild(equipBtn);
  const level=Number(item.enhanceLevel)||0,stage=Number(item.breakthroughStage)||0,cap=maxLevel(item),rawCost=enhancementCost(item),cost=rawCost?discountedCost(s,rawCost):null;
  if(level<cap&&cost){
   const upgradeWrap=document.createElement('div');upgradeWrap.className='gear-action-block';
   const upgradeBtn=document.createElement('button');upgradeBtn.className='secondary';upgradeBtn.type='button';upgradeBtn.textContent='強化 +'+(level+1);upgradeBtn.disabled=!materialCheck(s,cost);upgradeBtn.addEventListener('click',()=>enhance(item.uid));
   const costLabel=document.createElement('small');costLabel.textContent='必要：'+costText(cost);
   upgradeWrap.append(upgradeBtn,costLabel);actions.appendChild(upgradeWrap);
  }else if(level===cap&&stage<2){
   const costBreak=discountedCost(s,breakthroughCosts[stage]),breakWrap=document.createElement('div');breakWrap.className='gear-action-block';
   const breakBtn=document.createElement('button');breakBtn.className='primary';breakBtn.type='button';breakBtn.textContent='段階突破';breakBtn.disabled=!materialCheck(s,costBreak);breakBtn.addEventListener('click',()=>breakthrough(item.uid));
   const costLabel=document.createElement('small');costLabel.textContent='必要：'+costText(costBreak);
   breakWrap.append(breakBtn,costLabel);actions.appendChild(breakWrap);
  }else if(level===cap&&stage===2){
   const max=document.createElement('small');max.className='gear-max-label';max.textContent='最大強化';actions.appendChild(max);
  }
  card.append(main,actions);box.appendChild(card);
 });
}
function render(){
 const s=normalize(read()),t=totals(s);
 $('#gearAttack').textContent=t.atk;$('#gearDefense').textContent=t.def;$('#gearCount').textContent=t.count+' / 6';$('#gearPower').textContent=t.power;
 renderSlots(s);renderRecipes(s);renderInventory(s);
}
function craft(id){
 const recipe=recipes.find(x=>x.id===id);if(!recipe)return;
 const s=normalize(read());const cost=discountedCost(s,recipe.materials);if(!materialCheck(s,cost)){render();return}
 consume(s,cost);
 const item={uid:id+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),recipeId:id,name:recipe.name,slot:recipe.slot,emoji:recipe.emoji,rarity:recipe.rarity,element:recipe.element||null,atk:recipe.atk,def:recipe.def,baseAtk:recipe.atk,baseDef:recipe.def,enhanceLevel:0,breakthroughStage:0,craftedAt:new Date().toISOString()};
 s.gearInventory.push(item);write(s);
}
function equip(uid){
 const s=normalize(read()),item=s.gearInventory.find(x=>x.uid===uid);if(!item)return;
 s.gearEquipped[item.slot]=uid;write(s);
}
function enhance(uid){
 const s=normalize(read()),item=s.gearInventory.find(x=>x.uid===uid);if(!item)return;
 const rawCost=enhancementCost(item),cost=rawCost?discountedCost(s,rawCost):null;if(!cost||item.enhanceLevel>=maxLevel(item)||!materialCheck(s,cost))return;
 consume(s,cost);item.enhanceLevel=(Number(item.enhanceLevel)||0)+1;item.lastEnhancedAt=new Date().toISOString();write(s);
}
function breakthrough(uid){
 const s=normalize(read()),item=s.gearInventory.find(x=>x.uid===uid);if(!item)return;
 const stage=Number(item.breakthroughStage)||0,level=Number(item.enhanceLevel)||0;
 if(stage>=2||level!==maxLevel(item))return;
 const cost=discountedCost(s,breakthroughCosts[stage]);if(!materialCheck(s,cost))return;
 consume(s,cost);item.breakthroughStage=stage+1;item.breakthroughAt=new Date().toISOString();write(s);
}
window.addEventListener('lifequest-state-updated',render);
render();
})();