(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>{localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))};
const elements={
 '炎':{icon:'🔥',color:'fire'},
 '氷':{icon:'❄️',color:'ice'},
 '雷':{icon:'⚡',color:'thunder'},
 '毒':{icon:'☠️',color:'poison'},
 '風':{icon:'🌪️',color:'wind'},
 '地':{icon:'🪨',color:'earth'},
 '光':{icon:'✨',color:'light'},
 '闇':{icon:'🌑',color:'dark'}
};
const creatures=[
 {name:'森林ウサギ',rarity:'一般',icon:'🐇',element:'風',weakness:'風',resistance:'炎',habitat:'古代樹海'},
 {name:'苔角トカゲ',rarity:'一般',icon:'🦎',element:'地',weakness:'氷',resistance:'地',habitat:'蒼霧湿原'},
 {name:'巨大イノシシ',rarity:'希少',icon:'🐗',element:'地',weakness:'雷',resistance:'毒',habitat:'赤岩峡谷'},
 {name:'森の猟犬',rarity:'希少',icon:'🐺',element:'毒',weakness:'毒',resistance:'風',habitat:'古代樹海'},
 {name:'古代角獣',rarity:'レア',icon:'🦌',element:'地',weakness:'氷',resistance:'雷',habitat:'忘却遺跡'},
 {name:'翠眼の梟竜',rarity:'レア',icon:'🦉',element:'風',weakness:'雷',resistance:'風',habitat:'星降る高原'},
 {name:'森の守護獣',rarity:'超レア',icon:'🦁',element:'地',weakness:'炎',resistance:'地',habitat:'深淵樹海'},
 {name:'樹海の古王',rarity:'伝説',icon:'🐉',element:'闇',weakness:'光',resistance:'闇',habitat:'深淵樹海'}
];
const byName=Object.fromEntries(creatures.map(m=>[m.name,m]));
const effects={
 '炎':{name:'燃焼',icon:'🔥',description:'燃え広がる炎で群れを追い込み、狩猟数 +1体。',kind:'count',value:1},
 '氷':{name:'凍結',icon:'❄️',description:'凍結で逃げ道を塞ぎ、狩猟数 +1体。',kind:'count',value:1},
 '雷':{name:'麻痺',icon:'⚡',description:'電撃で動きを止め、狩猟数 +1体。',kind:'count',value:1},
 '毒':{name:'毒',icon:'☠️',description:'毒が回り、討伐素材を追加で +1個。',kind:'material',value:1},
 '風':{name:'連撃',icon:'🌪️',description:'風をまとった追撃で、狩猟数 +1体。',kind:'count',value:1},
 '地':{name:'破甲',icon:'🪨',description:'硬い外殻を砕き、討伐素材を追加で +1個。',kind:'material',value:1},
 '光':{name:'浄化',icon:'✨',description:'光の力で討伐経験値を追加で +8XP。',kind:'xp',value:8},
 '闇':{name:'呪印',icon:'🌑',description:'闇の印を刻み、深淵の呪片を +1個獲得。',kind:'rareMaterial',value:1}
};

const legacyElements={branch_fang:'風',moss_helm:'地',boar_armor:'地',hound_gauntlet:'雷',frost_greaves:'氷',star_talisman:'光',relic_ring:'光',guardian_crown:'地',ancient_king_blade:'光',ember_sabre:'炎',storm_lance:'雷',frostbite_edge:'氷',venom_fang:'毒'};
const itemElement=item=>item?.element||legacyElements[item?.recipeId]||null;
const weaponFor=s=>{
 const uid=s.gearEquipped?.weapon;
 return (s.gearInventory||[]).find(item=>item.uid===uid)||null;
};
const elementInfo=e=>e&&elements[e]?elements[e].icon+' '+e+'属性':'無属性';
function currentMatch(monster,s){
 const weapon=weaponFor(s),attack=itemElement(weapon);
 const matchup=attack===monster.weakness?'weak':attack===monster.resistance?'resist':'neutral';
 const equipped=Object.values(s.gearEquipped||{}),wardItems=(s.gearInventory||[]).filter(item=>item.slot!=='weapon'&&equipped.includes(item.uid)&&itemElement(item)===monster.element);
 return{weapon,attack,matchup,wardItems,guarded:wardItems.length>0};
}

function effectChance(match){
 if(!match.attack)return 0;
 if(match.matchup==='weak')return 0.4;
 if(match.matchup==='resist')return match.guarded?0.1:0;
 return 0.2;
}
function renderEffectPreview(match){
 const box=$('#statusEffectInfo');if(!box)return;
 box.replaceChildren();
 const title=document.createElement('b');title.textContent='属性状態異常・追加効果';
 const effect=match.attack?effects[match.attack]:null;
 const detail=document.createElement('p');detail.className='muted';
 const chance=effectChance(match);
 detail.textContent=effect?effect.icon+' '+effect.name+'：'+effect.description+' 発動率 '+Math.round(chance*100)+'%。':'属性武器を装備すると、武器属性に応じた状態異常・追加効果が発動する。';
 const note=document.createElement('small');note.textContent='弱点攻撃：40% ／ 通常相性：20% ／ 耐性相手：防具共鳴ありで10%、なしで0%。';
 box.append(title,detail,note);
}
function renderEffectCollection(){
 const s=read(),box=$('#elementalEffects');if(!box)return;
 const counts=s.elementalEffectCounts||{};
 box.replaceChildren();
 const entries=Object.entries(effects);
 entries.forEach(([element,effect])=>{
  const row=document.createElement('div');row.className='effect-record';
  const label=document.createElement('span');label.textContent=effect.icon+' '+effect.name+'（'+element+'）';
  const count=document.createElement('b');count.textContent=(Number(counts[element])||0)+'回';
  row.append(label,count);box.appendChild(row);
 });
}
function renderMatchup(){
 const select=$('#huntTarget');if(!select)return;
 const s=read(),selected=byName[select.value]||byName[s.huntTarget]||creatures[0];
 const match=currentMatch(selected,s),box=$('#elementMatchup');
 select.value=selected.name;
 const rows=[
  ['対象の属性',elementInfo(selected.element)],
  ['弱点属性',elementInfo(selected.weakness)],
  ['耐性属性',elementInfo(selected.resistance)],
  ['装備中の武器',match.weapon?match.weapon.name+'（'+elementInfo(match.attack)+'）':'武器未装備'],
  ['防具の属性防護',match.guarded?'あり（'+elementInfo(selected.element)+'）':'なし'],
  ['共鳴中の防具',match.wardItems.length?match.wardItems.map(x=>x.name).join('、'):'なし']
 ];
 box.replaceChildren();
 rows.forEach(([label,value])=>{
  const row=document.createElement('div');row.className='matchup-row';
  const l=document.createElement('span');l.textContent=label;
  const v=document.createElement('b');v.textContent=value;
  row.append(l,v);box.appendChild(row);
 });
 const status=document.createElement('div');status.className='element-verdict '+match.matchup;
 if(!match.attack)status.textContent='攻撃属性なし：属性武器で弱点を突ける。'+(match.guarded?' 防具の属性防護で +1体。':'');
 else if(match.matchup==='weak')status.textContent='弱点を突ける！ 狩猟数 +2体。'+(match.guarded?'防具の属性共鳴も発動して +1体。':'');
 else if(match.matchup==='resist')status.textContent='相手に耐性あり。'+(match.guarded?'防具の属性共鳴で耐性ペナルティを無効化。':'狩猟数 -1体（最低1体）。');
 else status.textContent='属性相性は通常。'+(match.guarded?'防具の属性共鳴で狩猟数 +1体。':'');
 box.appendChild(status);
 renderEffectPreview(match);
}
function renderBestiaryHints(){
 const s=read(),cards=document.querySelectorAll('#bestiary .rarity');
 cards.forEach((card,index)=>{
  const creature=creatures[index];if(!creature)return;
  let hint=card.querySelector('.element-field-note');
  if(!hint){hint=document.createElement('small');hint.className='element-field-note';card.appendChild(hint)}
  const discovered=Number(s.bestiary?.[creature.name])>0;
  hint.textContent=discovered?'弱点：'+elements[creature.weakness].icon+creature.weakness+' ／ 耐性：'+elements[creature.resistance].icon+creature.resistance:'属性情報：未発見';
 });
 renderEffectCollection();
}
function init(){
 const select=$('#huntTarget');if(!select)return;
 creatures.forEach(m=>{
  const option=document.createElement('option');option.value=m.name;option.textContent=m.icon+' '+m.name+'（'+m.rarity+'）';select.appendChild(option);
 });
 const s=read();select.value=byName[s.huntTarget]?s.huntTarget:creatures[0].name;
 select.addEventListener('change',()=>{
  const state=read();state.huntTarget=select.value;write(state);renderMatchup();
 });
 const hunt=$('#runHunt');
 hunt.onclick=()=>{
  const state=read();state.materials||={};state.bestiary||={};
  state.tickets=Number(state.tickets)||0;
  if(state.tickets<1){$('#huntResult').textContent='討伐権が足りません。デイリーミッションや週間目標を達成しよう。';return}
  const target=byName[select.value]||creatures[0],match=currentMatch(target,state);
  let count=2+Math.floor(Math.random()*5),bonus='',materialBonus=0,xpBonus=0,rareMaterialBonus=0;
  if(match.matchup==='weak'){count+=2;bonus='弱点属性を突いた！ +2体。'}
  else if(match.matchup==='resist'&&!match.guarded){count=Math.max(1,count-1);bonus='相手の耐性に阻まれた。-1体。'}
  else if(match.matchup==='resist'&&match.guarded){bonus='防具の属性共鳴で耐性ペナルティを無効化。'}
  else bonus=match.attack?'属性相性は通常。':'攻撃属性なし。';
  if(match.guarded&&match.matchup!=='resist'){count+=1;bonus+=' 防具共鳴で +1体。'}
  const effect=match.attack?effects[match.attack]:null,chance=effectChance(match),triggered=!!effect&&Math.random()<chance;
  if(triggered){
   if(effect.kind==='count')count+=effect.value;
   else if(effect.kind==='material')materialBonus+=effect.value;
   else if(effect.kind==='xp')xpBonus+=effect.value;
   else if(effect.kind==='rareMaterial')rareMaterialBonus+=effect.value;
   bonus+=effect.icon+effect.name+'が発動。';
   state.elementalEffectCounts||={};state.elementalEffectCounts[match.attack]=(Number(state.elementalEffectCounts[match.attack])||0)+1;
   state.elementalEffectHistory||=[];state.elementalEffectHistory.push({element:match.attack,effect:effect.name,target:target.name,at:new Date().toISOString()});
   state.elementalEffectHistory=state.elementalEffectHistory.slice(-30);
  }else if(effect){bonus+=effect.name+'は発動せず。'}
  state.tickets--;
  state.bestiary[target.name]=(Number(state.bestiary[target.name])||0)+count;
  const material=target.name+'の討伐素材';
  state.materials[material]=(Number(state.materials[material])||0)+count+materialBonus;
  if(rareMaterialBonus)state.materials['深淵の呪片']=(Number(state.materials['深淵の呪片'])||0)+rareMaterialBonus;
  state.xp=(Number(state.xp)||0)+count*4+xpBonus;
  state.huntTarget=target.name;
  state.lastHunt={target:target.name,element:match.attack,matchup:match.matchup,count,materialBonus,xpBonus,rareMaterialBonus,status:triggered?effect.name:null,at:new Date().toISOString()};
  write(state);renderMatchup();renderBestiaryHints();
  const affinity=(match.attack?'攻撃属性：'+elementInfo(match.attack)+'。 ':'')+(match.guarded?'防具共鳴：'+match.wardItems.map(x=>x.name).join('、')+'。':'');
  const bonusText=(materialBonus?'追加素材 +'+materialBonus+'個。 ':'')+(xpBonus?'追加経験値 +'+xpBonus+'XP。 ':'')+(rareMaterialBonus?'深淵の呪片 +'+rareMaterialBonus+'個。':'');
  $('#huntResult').textContent='遠征完了！ '+target.icon+' '+target.name+'に遭遇、'+count+'体を狩猟。'+bonus+' '+affinity+' '+material+' ×'+(count+materialBonus)+'。'+bonusText+'経験値 '+(count*4+xpBonus)+'XP を獲得。';
 };
 renderMatchup();renderBestiaryHints();
}
window.addEventListener('lifequest-state-updated',()=>{renderMatchup();renderBestiaryHints();renderEffectCollection()});
init();
})();