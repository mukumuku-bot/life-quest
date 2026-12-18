(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>{localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))};

const elements={
 '炎':{icon:'🔥'},'氷':{icon:'❄️'},'雷':{icon:'⚡'},'毒':{icon:'☠️'},
 '風':{icon:'🌪️'},'地':{icon:'🪨'},'光':{icon:'✨'},'闇':{icon:'🌑'}
};
const regions=[
 {name:'古代樹海',icon:'🌲',description:'樹齢千年の森。小型獣や森の猟犬が群れで暮らす。',drops:[{name:'古樹の樹脂塊',chance:0.22,min:1,max:2},{name:'月光キノコ',chance:0.04,min:1,max:1}]},
 {name:'蒼霧湿原',icon:'🌫️',description:'濃い霧と水辺が広がる湿原。毒や水辺に適応した生き物が多い。',drops:[{name:'霧沼の粘液',chance:0.22,min:1,max:2},{name:'沈泥の真珠',chance:0.04,min:1,max:1}]},
 {name:'赤岩峡谷',icon:'⛰️',description:'熱を帯びた岩壁と乾いた洞穴。硬い外殻を持つ獣が棲む。',drops:[{name:'赤岩の結晶',chance:0.22,min:1,max:2},{name:'火蜥蜴の鱗',chance:0.04,min:1,max:1}]},
 {name:'星降る高原',icon:'🌌',description:'夜空に近い高原。星の光を追う鳥や飛竜が現れる。',drops:[{name:'星屑の羽',chance:0.22,min:1,max:2},{name:'天文石',chance:0.04,min:1,max:1}]},
 {name:'忘却遺跡',icon:'🏛️',description:'古代文明の遺構。遺物に引き寄せられた甲虫や守衛が動き出す。',drops:[{name:'遺跡守衛の歯車',chance:0.22,min:1,max:2},{name:'時詠みの歯車',chance:0.04,min:1,max:1}]},
 {name:'白霜山脈',icon:'❄️',description:'氷雪に閉ざされた山脈。厚い毛皮と氷晶の力を持つ獣が暮らす。',drops:[{name:'氷壁の魔獣牙',chance:0.22,min:1,max:2},{name:'霜狼の毛皮',chance:0.04,min:1,max:1}]},
 {name:'翠風海岸',icon:'🌊',description:'風が吹き抜ける海岸と珊瑚礁。海棲生物や飛来する鳥が見られる。',drops:[{name:'嵐浜の狩猟貝',chance:0.22,min:1,max:2},{name:'嵐珠',chance:0.04,min:1,max:1}]},
 {name:'深淵樹海',icon:'🌑',description:'光の届かない禁域。守護獣と伝説級の古王が眠る。',drops:[{name:'影森の獣皮',chance:0.16,min:1,max:2},{name:'古王の黒曜片',chance:0.04,min:1,max:1}]}
];
const creatures=[
 {name:'森林ウサギ',rarity:'一般',icon:'🐇',element:'風',weakness:'風',resistance:'炎',habitat:'古代樹海',weight:68},
 {name:'森の猟犬',rarity:'希少',icon:'🐺',element:'毒',weakness:'毒',resistance:'風',habitat:'古代樹海',weight:27},
 {name:'古樹の月狐',rarity:'レア',icon:'🦊',element:'光',weakness:'闇',resistance:'光',habitat:'古代樹海',weight:5},
 {name:'苔角トカゲ',rarity:'一般',icon:'🦎',element:'地',weakness:'氷',resistance:'地',habitat:'蒼霧湿原',weight:68},
 {name:'霧沼ガエル',rarity:'希少',icon:'🐸',element:'毒',weakness:'雷',resistance:'毒',habitat:'蒼霧湿原',weight:27},
 {name:'沼底の大蛇',rarity:'レア',icon:'🐍',element:'毒',weakness:'雷',resistance:'毒',habitat:'蒼霧湿原',weight:5},
 {name:'砂岩モグラ',rarity:'一般',icon:'🦫',element:'地',weakness:'氷',resistance:'地',habitat:'赤岩峡谷',weight:68},
 {name:'巨大イノシシ',rarity:'希少',icon:'🐗',element:'地',weakness:'雷',resistance:'毒',habitat:'赤岩峡谷',weight:27},
 {name:'灼熱サソリ',rarity:'レア',icon:'🦂',element:'炎',weakness:'氷',resistance:'炎',habitat:'赤岩峡谷',weight:5},
 {name:'星明かりウサギ',rarity:'一般',icon:'🐇',element:'光',weakness:'闇',resistance:'光',habitat:'星降る高原',weight:60},
 {name:'星風フクロウ',rarity:'希少',icon:'🦉',element:'風',weakness:'雷',resistance:'風',habitat:'星降る高原',weight:25},
 {name:'翠眼の梟竜',rarity:'レア',icon:'🐉',element:'風',weakness:'雷',resistance:'風',habitat:'星降る高原',weight:13},
 {name:'流星の大鷹',rarity:'超レア',icon:'🦅',element:'雷',weakness:'地',resistance:'雷',habitat:'星降る高原',weight:2},
 {name:'ルーン甲虫',rarity:'一般',icon:'🪲',element:'光',weakness:'闇',resistance:'光',habitat:'忘却遺跡',weight:60},
 {name:'遺跡ゴーレム',rarity:'希少',icon:'🗿',element:'地',weakness:'雷',resistance:'地',habitat:'忘却遺跡',weight:25},
 {name:'古代角獣',rarity:'レア',icon:'🦌',element:'地',weakness:'氷',resistance:'雷',habitat:'忘却遺跡',weight:13},
 {name:'時詠みの守衛',rarity:'超レア',icon:'⏳',element:'光',weakness:'闇',resistance:'光',habitat:'忘却遺跡',weight:2},
 {name:'雪原ウサギ',rarity:'一般',icon:'🐇',element:'氷',weakness:'炎',resistance:'氷',habitat:'白霜山脈',weight:60},
 {name:'白霜オオカミ',rarity:'希少',icon:'🐺',element:'氷',weakness:'炎',resistance:'氷',habitat:'白霜山脈',weight:25},
 {name:'氷角ラム',rarity:'レア',icon:'🐏',element:'氷',weakness:'炎',resistance:'氷',habitat:'白霜山脈',weight:13},
 {name:'氷晶ワイバーン',rarity:'超レア',icon:'🐲',element:'氷',weakness:'雷',resistance:'氷',habitat:'白霜山脈',weight:2},
 {name:'珊瑚ガニ',rarity:'一般',icon:'🦀',element:'地',weakness:'雷',resistance:'地',habitat:'翠風海岸',weight:60},
 {name:'風切りカモメ',rarity:'希少',icon:'🕊️',element:'風',weakness:'雷',resistance:'風',habitat:'翠風海岸',weight:25},
 {name:'嵐甲の海亀',rarity:'レア',icon:'🐢',element:'地',weakness:'雷',resistance:'地',habitat:'翠風海岸',weight:13},
 {name:'暴風海蛇',rarity:'超レア',icon:'🐲',element:'雷',weakness:'地',resistance:'雷',habitat:'翠風海岸',weight:2},
 {name:'影鹿',rarity:'一般',icon:'🦌',element:'闇',weakness:'光',resistance:'闇',habitat:'深淵樹海',weight:55},
 {name:'深淵猟犬',rarity:'希少',icon:'🐕‍🦺',element:'闇',weakness:'光',resistance:'闇',habitat:'深淵樹海',weight:34},
 {name:'森の守護獣',rarity:'超レア',icon:'🦁',element:'地',weakness:'炎',resistance:'地',habitat:'深淵樹海',weight:10},
 {name:'樹海の古王',rarity:'伝説',icon:'🐉',element:'闇',weakness:'光',resistance:'闇',habitat:'深淵樹海',weight:1}
];
const monsterBehaviors={
  "森林ウサギ": {
    "name": "群れの連携",
    "pattern": "群れで散開し、追跡者を翻弄する",
    "chance": 0.38,
    "count": 2,
    "material": 0,
    "xp": 0
  },
  "森の猟犬": {
    "name": "包囲追撃",
    "pattern": "仲間と連携して獲物を追い込む",
    "chance": 0.32,
    "count": 1,
    "material": 1,
    "xp": 0
  },
  "古樹の月狐": {
    "name": "月影の幻惑",
    "pattern": "幻影で狩猟隊を惑わせる",
    "chance": 0.28,
    "count": 0,
    "material": 0,
    "xp": 10,
    "drop": "月光キノコ"
  },
  "苔角トカゲ": {
    "name": "苔岩の防壁",
    "pattern": "苔と岩をまとい、攻撃を受け流す",
    "chance": 0.34,
    "count": -1,
    "material": 2,
    "xp": 0
  },
  "霧沼ガエル": {
    "name": "毒霧の散布",
    "pattern": "毒霧で視界を奪い、素材を守る",
    "chance": 0.3,
    "count": -1,
    "material": 2,
    "xp": 0
  },
  "沼底の大蛇": {
    "name": "泥沼の締め付け",
    "pattern": "泥の中から獲物を締め上げる",
    "chance": 0.3,
    "count": -1,
    "material": 3,
    "xp": 0
  },
  "砂岩モグラ": {
    "name": "地中潜航",
    "pattern": "地中へ潜り、狩猟隊を翻弄する",
    "chance": 0.35,
    "count": -1,
    "material": 1,
    "xp": 0,
    "drop": "赤岩の結晶"
  },
  "巨大イノシシ": {
    "name": "猪突猛進",
    "pattern": "地面を砕く突進で群れを押し返す",
    "chance": 0.38,
    "count": 2,
    "material": 0,
    "xp": 0
  },
  "灼熱サソリ": {
    "name": "灼熱の毒針",
    "pattern": "熱を帯びた毒針で反撃する",
    "chance": 0.32,
    "count": -1,
    "material": 1,
    "xp": 0,
    "drop": "火蜥蜴の鱗"
  },
  "星明かりウサギ": {
    "name": "星光の跳躍",
    "pattern": "星明かりをまとって素早く跳ね回る",
    "chance": 0.35,
    "count": 1,
    "material": 0,
    "xp": 5
  },
  "星風フクロウ": {
    "name": "風切り急降下",
    "pattern": "上空から鋭い急降下を仕掛ける",
    "chance": 0.32,
    "count": 1,
    "material": 0,
    "xp": 0
  },
  "翠眼の梟竜": {
    "name": "翠風ブレス",
    "pattern": "旋回しながら風のブレスを放つ",
    "chance": 0.3,
    "count": 2,
    "material": 0,
    "xp": 5
  },
  "流星の大鷹": {
    "name": "流星急襲",
    "pattern": "流星のような速度で獲物を攫う",
    "chance": 0.24,
    "count": 3,
    "material": 0,
    "xp": 10
  },
  "ルーン甲虫": {
    "name": "符文硬化",
    "pattern": "古代文字を光らせ、外殻を硬化する",
    "chance": 0.34,
    "count": -1,
    "material": 2,
    "xp": 0,
    "drop": "遺跡守衛の歯車"
  },
  "遺跡ゴーレム": {
    "name": "古代防壁",
    "pattern": "石壁を展開して攻撃を遮断する",
    "chance": 0.34,
    "count": -1,
    "material": 3,
    "xp": 0
  },
  "古代角獣": {
    "name": "角槍の突進",
    "pattern": "巨大な角で正面から突き崩す",
    "chance": 0.32,
    "count": 2,
    "material": 0,
    "xp": 0
  },
  "時詠みの守衛": {
    "name": "時空の遅延",
    "pattern": "周囲の時間を歪めて動きを鈍らせる",
    "chance": 0.25,
    "count": -1,
    "material": 1,
    "xp": 15,
    "drop": "時詠みの歯車"
  },
  "雪原ウサギ": {
    "name": "雪煙ステップ",
    "pattern": "雪煙を巻き上げて追跡をかわす",
    "chance": 0.35,
    "count": -1,
    "material": 1,
    "xp": 0,
    "drop": "氷壁の魔獣牙"
  },
  "白霜オオカミ": {
    "name": "氷牙の連携",
    "pattern": "群れで連携し、氷牙の追撃を行う",
    "chance": 0.34,
    "count": 2,
    "material": 0,
    "xp": 0
  },
  "氷角ラム": {
    "name": "氷角の反撃",
    "pattern": "氷の角を立てて突進する",
    "chance": 0.32,
    "count": 1,
    "material": 1,
    "xp": 0
  },
  "氷晶ワイバーン": {
    "name": "氷晶の滑空",
    "pattern": "氷の翼で狩猟隊の頭上を旋回する",
    "chance": 0.26,
    "count": -1,
    "material": 2,
    "xp": 10
  },
  "珊瑚ガニ": {
    "name": "珊瑚の甲殻",
    "pattern": "珊瑚の殻に隠れて身を守る",
    "chance": 0.36,
    "count": -1,
    "material": 2,
    "xp": 0
  },
  "風切りカモメ": {
    "name": "潮風の攪乱",
    "pattern": "潮風を起こし、狩猟隊を分断する",
    "chance": 0.34,
    "count": -1,
    "material": 1,
    "xp": 0,
    "drop": "嵐珠"
  },
  "嵐甲の海亀": {
    "name": "嵐甲シェルター",
    "pattern": "嵐を帯びた甲羅で攻撃を受け止める",
    "chance": 0.3,
    "count": -1,
    "material": 3,
    "xp": 0
  },
  "暴風海蛇": {
    "name": "暴風の渦潮",
    "pattern": "渦潮を巻き起こして狩猟隊を翻弄する",
    "chance": 0.25,
    "count": -1,
    "material": 2,
    "xp": 15,
    "drop": "嵐珠"
  },
  "影鹿": {
    "name": "影渡り",
    "pattern": "影から影へ移動して追跡をかわす",
    "chance": 0.36,
    "count": -1,
    "material": 1,
    "xp": 5,
    "drop": "影森の獣皮"
  },
  "深淵猟犬": {
    "name": "闇夜の追跡",
    "pattern": "暗闇から一斉に襲いかかる",
    "chance": 0.34,
    "count": 2,
    "material": 1,
    "xp": 0
  },
  "森の守護獣": {
    "name": "森王の咆哮",
    "pattern": "咆哮で周囲の獣を呼び寄せる",
    "chance": 0.32,
    "count": 3,
    "material": 0,
    "xp": 10,
    "drop": "深緑核・影樹皮"
  },
  "樹海の古王": {
    "name": "古王の黒曜呪印",
    "pattern": "黒曜の呪印で狩猟隊を消耗させる",
    "chance": 0.28,
    "count": -2,
    "material": 2,
    "xp": 25,
    "drop": "古王の黒曜片"
  }
};
const byName=Object.fromEntries(creatures.map(m=>[m.name,m]));
const byRegion=Object.fromEntries(regions.map(r=>[r.name,r]));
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
const legacyElements={branch_fang:'風',moss_helm:'地',boar_armor:'地',hound_gauntlet:'雷',frost_greaves:'氷',star_talisman:'光',relic_ring:'光',guardian_crown:'地',ancient_king_blade:'光',ember_sabre:'炎',storm_lance:'雷',frostbite_edge:'氷',venom_fang:'毒',rootbreaker_axe:'地',dusk_reaper:'闇'};
const itemElement=item=>item?.element||legacyElements[item?.recipeId]||null;
const weaponFor=s=>(s.gearInventory||[]).find(item=>item.uid===s.gearEquipped?.weapon)||null;
const elementInfo=e=>e&&elements[e]?elements[e].icon+' '+e+'属性':(e==='水'?'💧 水属性':'無属性');
function currentMatch(monster,s){
 const weapon=weaponFor(s),attack=itemElement(weapon);
 const matchup=attack===monster.weakness?'weak':attack===monster.resistance?'resist':'neutral';
 const equipped=Object.values(s.gearEquipped||{}),wardItems=(s.gearInventory||[]).filter(item=>item.slot!=='weapon'&&equipped.includes(item.uid)&&itemElement(item)===monster.element);
 return{weapon,attack,matchup,wardItems,guarded:wardItems.length>0};
}
function effectChance(match,bonus=0){
 if(!match.attack)return 0;
 const base=match.matchup==='weak'?0.4:match.matchup==='resist'?(match.guarded?0.1:0):0.2;
 return Math.min(0.6,base+Math.max(0,Number(bonus)||0));
}
function renderMatchup(){
 const select=$('#huntArea');if(!select)return;
 const s=read(),region=byRegion[select.value]||byRegion[s.huntArea]||regions[0];
 select.value=region.name;
 const sceneIcon=$('#huntSceneIcon'),sceneTitle=$('#huntSceneTitle'),sceneDescription=$('#huntSceneDescription');
 if(sceneIcon)sceneIcon.textContent=region.icon;
 if(sceneTitle)sceneTitle.textContent=region.name+'・狩猟区域';
 if(sceneDescription)sceneDescription.textContent=region.description;
 const pool=creatures.filter(m=>m.habitat===region.name);
 const box=$('#ecosystemInfo');box.replaceChildren();
 const intro=document.createElement('p');intro.className='muted';intro.textContent=region.icon+' '+region.description;
 const list=document.createElement('div');list.className='ecosystem-roster';
 pool.forEach(m=>{
  const row=document.createElement('div');row.className='ecosystem-species';
  const label=document.createElement('span');label.textContent=m.icon+' '+m.name+'（'+m.rarity+'）';
  const info=document.createElement('div');info.className='ecosystem-species-info';
  const weight=document.createElement('b');weight.textContent=m.weight+'%';
  const behavior=monsterBehaviors[m.name];
  const skill=document.createElement('small');skill.textContent=behavior?'固有行動：'+behavior.name+'（発動 '+Math.round(behavior.chance*100)+'%）':'固有行動：未設定';
  const pattern=document.createElement('small');pattern.className='ecosystem-pattern';pattern.textContent=behavior?behavior.pattern:'';
  info.append(weight,skill,pattern);row.append(label,info);list.appendChild(row);
 });
 const drops=document.createElement('div');drops.className='ecosystem-drops';
 const dropTitle=document.createElement('b');dropTitle.textContent='狩猟限定の副産物';
 drops.appendChild(dropTitle);
 region.drops.forEach(drop=>{
  const row=document.createElement('small');row.textContent=drop.name+'：'+Math.round(drop.chance*100)+'%';drops.appendChild(row);
 });
 const weapon=weaponFor(s),weaponLine=document.createElement('p');weaponLine.className='muted';
 weaponLine.textContent='装備中の武器：'+(weapon?weapon.name+'（'+elementInfo(itemElement(weapon))+'）':'なし。属性武器で弱点を狙おう。');
 box.append(intro,list,drops,weaponLine);
 const matchBox=$('#elementMatchup');matchBox.replaceChildren();
 const hint=document.createElement('div');hint.className='element-verdict neutral';
 hint.textContent='遭遇するモンスターごとに弱点・耐性を判定。遭遇後に武器属性と防具共鳴の効果を反映します。';
 matchBox.appendChild(hint);
 const status=$('#statusEffectInfo');if(status){
  status.replaceChildren();
  const title=document.createElement('b');title.textContent='属性状態異常・追加効果';
  const effect=effects[itemElement(weapon)];
  const desc=document.createElement('p');desc.className='muted';
  desc.textContent=effect?effect.icon+' '+effect.name+'：'+effect.description+' 発動率は遭遇した相手との相性によって0〜40%。': '属性武器を装備すると、武器属性に応じた状態異常・追加効果が発動する。';
  const note=document.createElement('small'),avatarBonus=window.LQAvatar?.getBonuses(s)||{},extraChance=Math.round((Number(avatarBonus.statusChance)||0)*100);note.textContent='基礎発動率：弱点40% ／ 通常20% ／ 耐性（防具共鳴あり）10%。現在の能力補正：+'+extraChance+'ポイント（上限60%）。';
  status.append(title,desc,note);
 }
}
function renderBestiaryHints(){
 const s=read(),cards=document.querySelectorAll('#bestiary .rarity');
 cards.forEach((card,index)=>{
  const creature=creatures[index];if(!creature)return;
  let hint=card.querySelector('.element-field-note');
  if(!hint){hint=document.createElement('small');hint.className='element-field-note';card.appendChild(hint)}
  const discovered=Number(s.bestiary?.[creature.name])>0;
  hint.textContent=discovered?creature.habitat+' ／ 弱点：'+elements[creature.weakness]?.icon+creature.weakness+' ／ 耐性：'+elements[creature.resistance]?.icon+creature.resistance:'生息地・属性情報：未発見';
  let behaviorHint=card.querySelector('.behavior-field-note');if(!behaviorHint){behaviorHint=document.createElement('small');behaviorHint.className='behavior-field-note';card.appendChild(behaviorHint)}
  const behavior=monsterBehaviors[creature.name];const behaviorCount=Number(s.monsterBehaviorCounts?.[creature.name])||0;
  behaviorHint.textContent=discovered&&behavior?'固有行動：'+behavior.name+' ／ 発動 '+behaviorCount+'回':'固有行動：未発見';
 });
 renderEffectCollection();
}
function renderEffectCollection(){
 const s=read(),box=$('#elementalEffects');if(!box)return;
 const counts=s.elementalEffectCounts||{};box.replaceChildren();
 Object.entries(effects).forEach(([element,effect])=>{
  const row=document.createElement('div');row.className='effect-record';
  const label=document.createElement('span');label.textContent=effect.icon+' '+effect.name+'（'+element+'）';
  const count=document.createElement('b');count.textContent=(Number(counts[element])||0)+'回';
  row.append(label,count);box.appendChild(row);
 });
}
function rollEncounter(region){
 const pool=creatures.filter(m=>m.habitat===region.name),roll=Math.random()*100;
 let cumulative=0;
 for(const creature of pool){cumulative+=creature.weight;if(roll<cumulative)return creature}
 return pool[pool.length-1];
}
function rollMonsterBehavior(monster,state){
 const behavior=monsterBehaviors[monster.name];
 if(!behavior||Math.random()>=behavior.chance)return{behavior,triggered:false,count:0,material:0,xp:0,drop:null};
 state.monsterBehaviorCounts||={};
 state.monsterBehaviorCounts[monster.name]=(Number(state.monsterBehaviorCounts[monster.name])||0)+1;
 state.monsterBehaviorHistory||=[];
 state.monsterBehaviorHistory.push({monster:monster.name,behavior:behavior.name,at:new Date().toISOString()});
 state.monsterBehaviorHistory=state.monsterBehaviorHistory.slice(-50);
 return{behavior,triggered:true,count:behavior.count||0,material:behavior.material||0,xp:behavior.xp||0,drop:behavior.drop||null};
}
function rollRegionalDrops(region,state,avatarBonus={}){
 const found=[];
 region.drops.forEach(drop=>{
  const chance=Math.min(0.85,drop.chance+(Number(avatarBonus.regionalChance)||0));
  if(Math.random()<chance){
   const amount=drop.min+Math.floor(Math.random()*(drop.max-drop.min+1))+(Number(avatarBonus.regionalAmount)||0);
   state.materials[drop.name]=(Number(state.materials[drop.name])||0)+amount;
   found.push(drop.name+' ×'+amount);
  }
 });
 return found;
}

function renderHuntAction(region,target,match,triggered,effect){
 const stage=$('#huntActionStage');if(!stage)return;
 const elementClasses={'炎':'element-fire','氷':'element-ice','雷':'element-lightning','毒':'element-poison','風':'element-wind','地':'element-earth','光':'element-light','闇':'element-dark'};
 const matchupLabel=match.matchup==='weak'?'弱点属性':match.matchup==='resist'?(match.guarded?'防具共鳴':'耐性あり'):'通常相性';
 const statusLabel=triggered&&effect?matchupLabel+' ・ '+effect.name:matchupLabel;
 const card=document.createElement('div');
 card.className='hunt-action-card'+(elementClasses[match.attack]?' '+elementClasses[match.attack]:'');
 const header=document.createElement('div');header.className='hunt-action-header';
 const heading=document.createElement('strong');heading.textContent='狩猟アクション';
 const status=document.createElement('span');status.textContent=statusLabel;
 header.append(heading,status);
 const track=document.createElement('div');track.className='hunt-action-track';
 const weapon=document.createElement('div');weapon.className='hunt-action-weapon';
 const weaponGlyph=document.createElement('span');weaponGlyph.className='hunt-action-weapon-glyph';weaponGlyph.textContent='⚔';
 const weaponName=document.createElement('small');weaponName.textContent=match.weapon?.name||'武器なし';
 weapon.append(weaponGlyph,weaponName);
 const trail=document.createElement('div');trail.className='hunt-action-trail';trail.setAttribute('aria-hidden','true');
 const targetNode=document.createElement('div');targetNode.className='hunt-action-target';
 const targetGlyph=document.createElement('span');targetGlyph.className='hunt-action-target-glyph';targetGlyph.textContent=target.icon||'🐾';
 const targetName=document.createElement('small');targetName.textContent=target.name;
 targetNode.append(targetGlyph,targetName);
 track.append(weapon,trail,targetNode);
 const footer=document.createElement('div');footer.className='hunt-action-footer';footer.textContent=region.name+'で遭遇';
 card.append(header,track,footer);
 stage.replaceChildren(card);
 stage.classList.add('is-active');
}
function init(){
 const select=$('#huntArea');if(!select)return;
 regions.forEach(region=>{
  const option=document.createElement('option');option.value=region.name;option.textContent=region.icon+' '+region.name;select.appendChild(option);
 });
 const s=read();select.value=byRegion[s.huntArea]?s.huntArea:'古代樹海';
 select.addEventListener('change',()=>{
  const state=read();state.huntArea=select.value;write(state);renderMatchup();
 });
 $('#runHunt').onclick=()=>{
  const state=read();state.materials||={};state.bestiary||={};
  state.tickets=Number(state.tickets)||0;
  if(state.tickets<1){$('#huntResult').textContent='討伐権が足りません。デイリーミッションや週間目標を達成しよう。';return}
  const avatarBonus=window.LQAvatar?.getBonuses(state)||{};
  const region=byRegion[select.value]||regions[0],target=rollEncounter(region),match=currentMatch(target,state);
  let count=2+Math.floor(Math.random()*5)+(Number(avatarBonus.huntCount)||0),bonus='',materialBonus=0,xpBonus=0,rareMaterialBonus=0;
  if(match.matchup==='weak'){count+=2;bonus='弱点属性を突いた！ +2体。'}
  else if(match.matchup==='resist'&&!match.guarded){count=Math.max(1,count-1);bonus='相手の耐性に阻まれた。-1体。'}
  else if(match.matchup==='resist'&&match.guarded){bonus='防具の属性共鳴で耐性ペナルティを無効化。'}
  else bonus=match.attack?'属性相性は通常。':'攻撃属性なし。';
  if(match.guarded&&match.matchup!=='resist'){count+=1;bonus+=' 防具共鳴で +1体。'}
  if(avatarBonus.huntCount)bonus+=' 冒険者の種族・職業・スキル補正 +'+avatarBonus.huntCount+'体。';
  const effect=match.attack?effects[match.attack]:null,chance=effectChance(match,avatarBonus.statusChance),triggered=!!effect&&Math.random()<chance;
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
  const behaviorResult=rollMonsterBehavior(target,state);
  if(behaviorResult.triggered){
   count+=behaviorResult.count;
   materialBonus+=behaviorResult.material;
   xpBonus+=behaviorResult.xp;
   bonus+=' 🐾'+behaviorResult.behavior.name+'が発動：'+behaviorResult.behavior.pattern+'。';
   if(behaviorResult.drop){state.materials[behaviorResult.drop]=(Number(state.materials[behaviorResult.drop])||0)+1;}
  }else{
   bonus+=' '+target.name+'の固有行動「'+(behaviorResult.behavior?.name||'—')+'」は発動せず。';
  }
  count=Math.max(1,count);
  state.tickets--;
  state.bestiary[target.name]=(Number(state.bestiary[target.name])||0)+count;
  const material=target.name+'の討伐素材';
  state.materials[material]=(Number(state.materials[material])||0)+count+materialBonus;
  if(rareMaterialBonus)state.materials['深淵の呪片']=(Number(state.materials['深淵の呪片'])||0)+rareMaterialBonus;
  state.xp=(Number(state.xp)||0)+count*4+xpBonus;
  const regionalDrops=rollRegionalDrops(region,state,avatarBonus);
  state.huntArea=region.name;
  state.lastHunt={area:region.name,target:target.name,element:match.attack,matchup:match.matchup,count,materialBonus,xpBonus,rareMaterialBonus,status:triggered?effect.name:null,behavior:behaviorResult.triggered?behaviorResult.behavior.name:null,behaviorTriggered:behaviorResult.triggered,behaviorDrop:behaviorResult.drop,regionalDrops,avatarBonuses:{huntCount:avatarBonus.huntCount||0,statusChance:avatarBonus.statusChance||0,regionalChance:avatarBonus.regionalChance||0,regionalAmount:avatarBonus.regionalAmount||0},at:new Date().toISOString()};
  write(state);renderMatchup();renderBestiaryHints();
  renderHuntAction(region,target,match,triggered,effect);
  const affinity=(match.attack?'攻撃属性：'+elementInfo(match.attack)+'。 ':'')+(match.guarded?'防具共鳴：'+match.wardItems.map(x=>x.name).join('、')+'。':'');
  const bonusText=(materialBonus?'追加素材 +'+materialBonus+'個。 ':'')+(xpBonus?'追加経験値 +'+xpBonus+'XP。 ':'')+(rareMaterialBonus?'深淵の呪片 +'+rareMaterialBonus+'個。':'');
  const regionalText=regionalDrops.length?' 地域副産物：'+regionalDrops.join('、')+'。':'';
  const behaviorDropText=behaviorResult.triggered&&behaviorResult.drop?' 固有行動の追加獲得：'+behaviorResult.drop+' ×1。':'';
  const avatarText=(avatarBonus.statusChance?'属性効果率 +'+Math.round(avatarBonus.statusChance*100)+'ポイント。 ':'')+(avatarBonus.regionalChance?'副産物率 +'+Math.round(avatarBonus.regionalChance*100)+'ポイント。 ':'')+(avatarBonus.regionalAmount?'副産物量 +'+avatarBonus.regionalAmount+'個。':'');
  $('#huntResult').textContent='遠征完了！ '+region.icon+' '+region.name+'で '+target.icon+' '+target.name+'に遭遇、'+count+'体を狩猟。'+bonus+' '+affinity+' '+material+' ×'+(count+materialBonus)+'。'+bonusText+'経験値 '+(count*4+xpBonus)+'XP を獲得。'+avatarText+regionalText+behaviorDropText;
 };
 renderMatchup();renderBestiaryHints();renderEffectCollection();
}
window.addEventListener('lifequest-state-updated',()=>{renderMatchup();renderBestiaryHints();renderEffectCollection()});
init();
})();