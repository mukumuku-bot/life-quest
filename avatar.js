(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>{localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))};
const races={
 human:{name:'人間',face:'🧑',trait:'柔軟な成長',effect:'デイリー記録の保存時に追加XP +2'},
 elf:{name:'エルフ',face:'🧝',trait:'森との共鳴',effect:'探索の素材抽選 +1回'},
 beast:{name:'獣人',face:'🐺',trait:'野生の勘',effect:'討伐時の狩猟数 +1体'},
 dwarf:{name:'ドワーフ',face:'🧔',trait:'職人の血',effect:'工房の必要素材を各種類 -1（最低1）'}
};
const classes={
 warrior:{name:'剣士',effect:'討伐時の狩猟数 +1体'},
 ranger:{name:'レンジャー',effect:'狩猟限定副産物の抽選率 +5ポイント'},
 mage:{name:'魔術師',effect:'属性効果の発動率 +10ポイント'},
 alchemist:{name:'錬金術師',effect:'狩猟限定副産物の獲得量 +1'}
};
const skills=[
{id:'keen_eye',name:'観察眼',type:'探索',desc:'探索の素材抽選回数 +1回。'},
{id:'fieldcraft',name:'野外知識',type:'探索',desc:'探索で発見する素材の量 +1個／抽選。'},
{id:'slayer',name:'狩人の心得',type:'討伐',desc:'討伐時の狩猟数 +1体。'},
{id:'elemental',name:'属性研究',type:'討伐',desc:'属性効果の発動率 +10ポイント。'},
{id:'forger',name:'鍛冶の勘',type:'工房',desc:'工房の必要素材を各種類 -1（最低1）。'},
{id:'collector',name:'収集家',type:'収集',desc:'狩猟限定副産物の抽選率 +5ポイント。'},
{id:'focus',name:'集中力',type:'日課',desc:'デイリー記録の保存時に追加XP +3。'},
{id:'planner',name:'計画術',type:'日課',desc:'週末イベントのスコア +5点。'}
];
const defaults={race:'human',job:'warrior',hair:'short',hairColor:'black',eyes:'blue',style:'calm'};
const palette={
 skin:{human:'#e9bd9c',elf:'#f1d9c2',beast:'#c9936d',dwarf:'#d2a27b'},
 hair:{black:'#28252a',brown:'#70472f',gold:'#d9b45f',silver:'#bfc7cf',blue:'#416e9d',red:'#a94e43'},
 eyes:{blue:'#5da5df',green:'#4e9b70',red:'#c45c58',gold:'#d8ae48',violet:'#9165c8'},
 outfit:{warrior:'#77534b',ranger:'#365f49',mage:'#51467b',alchemist:'#896333'},
 trim:{warrior:'#d6b46e',ranger:'#a6c47e',mage:'#b6a2e5',alchemist:'#e2c078'}
};
const slotLabels={weapon:'武器',head:'頭',body:'胴',arms:'腕',legs:'脚',accessory:'装飾品'};
function level(s){return 1+Math.floor((Number(s.xp)||0)/100)}
function getBonuses(s=read()){
 const a={...defaults,...(s.avatar||{})},selected=s.avatarSkills||{};
 const race=races[a.race]||races.human,job=classes[a.job]||classes.warrior;
 const b={dailyXp:0,exploreRolls:0,exploreMaterial:0,huntCount:0,statusChance:0,regionalChance:0,regionalAmount:0,craftDiscount:0,weekendScore:0};
 if(a.race==='human')b.dailyXp+=2;
 if(a.race==='elf')b.exploreRolls+=1;
 if(a.race==='beast')b.huntCount+=1;
 if(a.race==='dwarf')b.craftDiscount+=1;
 if(a.job==='warrior')b.huntCount+=1;
 if(a.job==='ranger')b.regionalChance+=0.05;
 if(a.job==='mage')b.statusChance+=0.10;
 if(a.job==='alchemist')b.regionalAmount+=1;
 if(selected.keen_eye)b.exploreRolls+=1;
 if(selected.fieldcraft)b.exploreMaterial+=1;
 if(selected.slayer)b.huntCount+=1;
 if(selected.elemental)b.statusChance+=0.10;
 if(selected.forger)b.craftDiscount+=1;
 if(selected.collector)b.regionalChance+=0.05;
 if(selected.focus)b.dailyXp+=3;
 if(selected.planner)b.weekendScore+=5;
 return{...b,race,job,raceName:race.name,jobName:job.name,trait:race.trait};
}
function escapeXml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]))}
function equippedItems(s){
 const inventory=Array.isArray(s.gearInventory)?s.gearInventory:[];
 const equipped=s.gearEquipped||{};
 return Object.fromEntries(Object.keys(slotLabels).map(slot=>[slot,inventory.find(item=>item.uid===equipped[slot])||null]));
}
function avatarSvg(s,avatar){
 const a={...defaults,...avatar},eq=equippedItems(s);
 const skin=palette.skin[a.race]||palette.skin.human,hair=palette.hair[a.hairColor]||palette.hair.black,eye=palette.eyes[a.eyes]||palette.eyes.blue;
 const cloth=palette.outfit[a.job]||palette.outfit.warrior,trim=palette.trim[a.job]||palette.trim.warrior;
 const elf=a.race==='elf',beast=a.race==='beast',dwarf=a.race==='dwarf';
 const hairBack=a.hair==='long'
  ? '<path d="M76 76 Q65 32 102 28 Q151 14 169 62 L169 179 Q155 193 145 168 L145 107 L91 109 L91 171 Q76 183 65 159 Z" fill="'+hair+'"/>'
  : a.hair==='tied'
   ? '<path d="M77 77 Q70 28 112 25 Q158 21 166 65 L159 123 L144 111 L91 109 L81 129 Z" fill="'+hair+'"/><path d="M157 58 Q199 58 187 112 Q181 133 166 143 L158 126 Q177 99 157 88 Z" fill="'+hair+'"/>'
   : a.hair==='wild'
    ? '<path d="M74 87 L64 54 L91 62 L89 29 L112 50 L127 20 L140 51 L170 34 L160 71 L177 60 L164 111 L83 115 Z" fill="'+hair+'"/>'
    : '<path d="M76 85 Q68 35 105 27 Q151 16 166 65 L159 111 L143 100 L90 105 L81 116 Z" fill="'+hair+'"/>';
 const ears=elf
  ? '<path d="M82 83 L39 57 L69 111 Z M158 83 L201 57 L171 111 Z" fill="'+skin+'" stroke="#8e6654" stroke-width="2"/>'
  : beast
   ? '<path d="M86 61 L73 15 Q105 21 111 58 Z M154 61 L167 15 Q135 21 129 58 Z" fill="'+skin+'" stroke="#805c48" stroke-width="2"/><path d="M87 51 L81 27 L101 53 Z M153 51 L159 27 L139 53 Z" fill="#d98d91"/>'
   : '<path d="M80 83 Q62 78 65 101 Q69 119 86 112 M160 83 Q178 78 175 101 Q171 119 154 112" fill="'+skin+'" stroke="#9d7560" stroke-width="2"/>';
 const tail=beast?'<path d="M151 198 Q203 180 197 224 Q191 243 170 232" fill="none" stroke="'+skin+'" stroke-width="13" stroke-linecap="round"/><path d="M188 218 Q204 210 202 197" fill="none" stroke="#d2a27b" stroke-width="9" stroke-linecap="round"/>':'';
 const beard=dwarf?'<path d="M88 105 Q120 125 152 105 L147 147 Q136 178 120 186 Q102 174 93 147 Z" fill="'+hair+'"/><path d="M107 145 L120 169 L134 145" fill="none" stroke="#d2aa85" stroke-width="3"/>':'';
 const hairTop=a.hair==='wild'
  ? '<path d="M78 79 Q75 45 103 42 Q117 25 130 43 Q153 31 163 66 L151 78 Q122 60 93 84 Z" fill="'+hair+'"/>'
  : '<path d="M78 83 Q72 37 111 31 Q151 24 164 72 L154 84 Q139 61 124 63 Q102 57 87 88 Z" fill="'+hair+'"/>';
 const fringe=a.hair==='long'
  ? '<path d="M82 79 Q95 72 105 88 L99 119 Q87 113 82 101 Z M155 75 Q143 76 137 91 L143 117 Q155 110 158 98 Z" fill="'+hair+'"/>'
  : a.hair==='tied'
   ? '<path d="M83 78 Q104 66 116 82 L110 96 L87 94 Z M151 76 L164 79 L154 101 L143 92 Z" fill="'+hair+'"/>'
   : '<path d="M80 82 Q102 67 119 78 Q136 66 158 83 L149 95 Q137 86 123 91 Q102 83 89 99 Z" fill="'+hair+'"/>';
 const rarityColor={'一般':'#aab6b0','希少':'#7fc49a','レア':'#73b9e7','超レア':'#c49aef','伝説':'#f1c86d'};
 const metal=item=>rarityColor[item?.rarity]||'#9ba9a2';
 const glowItems=Object.values(eq).filter(item=>item&&['超レア','伝説'].includes(item.rarity));
 const glowColor=glowItems.some(item=>item.rarity==='伝説')?'#f1c86d':'#c49aef';
 const rarityAura=glowItems.length?'<g opacity=".65"><circle cx="120" cy="126" r="103" fill="none" stroke="'+glowColor+'" stroke-width="2" stroke-dasharray="4 8"/><path d="M35 118 L43 108 L51 118 L43 128 Z M189 77 L197 67 L205 77 L197 87 Z M183 224 L191 214 L199 224 L191 234 Z" fill="'+glowColor+'"/></g>':'';
 const enhanceTotal=Object.values(eq).reduce((sum,item)=>sum+(Number(item?.enhanceLevel)||0),0);
 const enhancementFx=enhanceTotal?'<g fill="#ffe7a1" stroke="#fff0bb" stroke-width="1" opacity=".9"><path d="M51 132 L54 140 L62 143 L54 146 L51 154 L48 146 L40 143 L48 140 Z M191 142 L194 149 L201 152 L194 155 L191 162 L188 155 L181 152 L188 149 Z M120 192 L123 199 L130 202 L123 205 L120 212 L117 205 L110 202 L117 199 Z"/></g>':'';
 const headColor=metal(eq.head);
 const headArmor=!eq.head?'':eq.head.recipeId==='guardian_crown'
  ? '<path d="M76 78 L82 42 L99 59 L120 21 L141 59 L158 42 L164 78 L150 86 L90 86 Z" fill="#b68a3d" stroke="'+headColor+'" stroke-width="5"/><path d="M120 31 L120 74 M93 55 L103 77 M147 55 L137 77" stroke="#f6df9c" stroke-width="3"/><circle cx="120" cy="55" r="8" fill="#69d3bd" stroke="#fff0b5" stroke-width="2"/>'
  : eq.head.recipeId==='moss_helm'
   ? '<path d="M78 82 Q74 39 120 30 Q166 39 162 82 L148 91 L92 91 Z" fill="#788c76" stroke="'+headColor+'" stroke-width="5"/><path d="M83 67 L59 42 L75 83 M157 67 L181 42 L165 83" fill="#a6b68d" stroke="'+headColor+'" stroke-width="4"/><path d="M94 55 Q120 43 146 55" fill="none" stroke="#d4dfb7" stroke-width="4"/>'
   : '<path d="M78 78 Q78 23 120 22 Q163 24 163 78 L150 73 L145 57 L95 57 L90 74 Z" fill="#71827e" stroke="'+headColor+'" stroke-width="5"/><path d="M111 28 L120 17 L129 28" fill="none" stroke="'+headColor+'" stroke-width="4"/><path d="M91 72 L149 72" stroke="#d8e2dd" stroke-width="3"/>';
 const bodyColor=metal(eq.body);
 const bodyArmor=!eq.body?'':eq.body.recipeId==='boar_armor'
  ? '<path d="M80 133 Q120 116 160 133 L151 207 Q120 222 89 207 Z" fill="#805b43" stroke="'+bodyColor+'" stroke-width="5"/><path d="M89 143 L111 151 L105 186 L91 190 Z M151 143 L129 151 L135 186 L149 190 Z" fill="#b08a61" stroke="#47392e" stroke-width="3"/><path d="M98 145 L120 160 L142 145 L140 204 L100 204 Z" fill="#614b3d" stroke="'+bodyColor+'" stroke-width="3"/><path d="M98 147 L120 162 L142 147 M120 162 L120 205" fill="none" stroke="#e2c48b" stroke-width="4"/><path d="M84 137 L74 128 L91 126 M156 137 L166 128 L149 126" fill="#e4d0a3" stroke="'+bodyColor+'" stroke-width="3"/>'
  : '<path d="M80 133 Q120 116 160 133 L151 207 Q120 222 89 207 Z" fill="#788c87" stroke="'+bodyColor+'" stroke-width="5"/><path d="M98 145 L120 160 L142 145 M120 160 L120 205" fill="none" stroke="#d9c28a" stroke-width="3"/>';
 const armColor=metal(eq.arms);
 const armArmor=!eq.arms?'':eq.arms.recipeId==='hound_gauntlet'
  ? '<path d="M56 146 L70 150 L78 194 L64 202 Z M170 146 L184 150 L176 202 L162 194 Z" fill="#596c75" stroke="'+armColor+'" stroke-width="4"/><path d="M62 162 L75 171 L70 191 L58 187 Z M178 162 L165 171 L170 191 L182 187 Z" fill="#a6d2dc" stroke="#536d79" stroke-width="2"/><path d="M59 146 L52 135 L68 141 M181 146 L188 135 L172 141" fill="none" stroke="'+armColor+'" stroke-width="4"/>'
  : '<path d="M56 146 L70 150 L78 194 L64 202 Z M170 146 L184 150 L176 202 L162 194 Z" fill="#8d9b96" stroke="'+armColor+'" stroke-width="3"/>';
 const legColor=metal(eq.legs);
 const legArmor=!eq.legs?'':eq.legs.recipeId==='frost_greaves'
  ? '<path d="M78 211 L111 214 L105 258 L72 258 Z M129 214 L162 211 L168 258 L135 258 Z" fill="#7ab8cf" stroke="'+legColor+'" stroke-width="4"/><path d="M80 220 L105 225 L99 248 L77 249 Z M135 225 L160 220 L163 249 L141 248 Z" fill="#c8f2f6" stroke="#4f91ac" stroke-width="2"/><path d="M84 216 L96 204 L103 218 M156 216 L144 204 L137 218" fill="#e4fbff" stroke="'+legColor+'" stroke-width="2"/>'
  : '<path d="M78 211 L111 214 L105 258 L72 258 Z M129 214 L162 211 L168 258 L135 258 Z" fill="#8d9b96" stroke="'+legColor+'" stroke-width="3"/>';
 const accessoryColor=metal(eq.accessory);
 const accessory=!eq.accessory?'':eq.accessory.recipeId==='relic_ring'
  ? '<path d="M102 145 Q120 164 138 145" fill="none" stroke="'+accessoryColor+'" stroke-width="4"/><circle cx="120" cy="167" r="9" fill="none" stroke="#e9d69b" stroke-width="3"/><circle cx="120" cy="167" r="4" fill="#8bc6e4"/>'
  : '<path d="M103 143 L120 164 L137 143" fill="none" stroke="'+accessoryColor+'" stroke-width="4"/><path d="M120 161 L130 173 L120 188 L110 173 Z" fill="#6dc5bc" stroke="'+accessoryColor+'" stroke-width="3"/><path d="M120 166 L120 181" stroke="#e7ffff" stroke-width="2"/>';
 const weapon=eq.weapon,weaponColor=metal(weapon);
 const weaponGraphic=(()=>{
  if(!weapon)return '<g transform="translate(181 190) rotate(25)"><path d="M0 12 L-4 -26 L0 -34 L4 -26 L4 12 Z" fill="#d3d8d2" stroke="'+trim+'" stroke-width="2"/><path d="M-11 7 L11 7 L8 12 L-8 12 Z" fill="'+trim+'"/><path d="M0 12 L0 30" stroke="#835c45" stroke-width="5"/></g>';
  const id=weapon.recipeId;
  if(id==='ancient_king_blade')return '<g transform="translate(181 191) rotate(22)"><path d="M0 -43 L17 -13 L11 15 L0 27 L-11 15 L-17 -13 Z" fill="#f0d17a" stroke="'+weaponColor+'" stroke-width="4"/><path d="M0 -35 L7 -12 L0 5 L-7 -12 Z" fill="#fff4c1"/><path d="M-15 17 L15 17 L11 24 L-11 24 Z" fill="#b58a43" stroke="#f5dda0" stroke-width="2"/><path d="M0 24 L0 44" stroke="#5a453e" stroke-width="7"/><circle cx="0" cy="-12" r="5" fill="#fff5cb"/></g>';
  if(id==='ember_sabre')return '<g transform="translate(181 191) rotate(24)"><path d="M0 23 Q-17 -2 -5 -40 Q7 -25 8 -11 Q21 -5 8 23 Z" fill="#ef794b" stroke="#ffc06c" stroke-width="3"/><path d="M1 15 Q-5 -4 2 -25 Q10 -3 1 15" fill="#ffe5a0"/><path d="M-11 18 L12 18 L9 24 L-8 24 Z" fill="#8b563e"/><path d="M0 24 L0 43" stroke="#5b4036" stroke-width="6"/></g>';
  if(id==='storm_lance')return '<g transform="translate(181 191) rotate(18)"><path d="M0 -50 L12 -25 L0 -12 L-12 -25 Z" fill="#f6e68c" stroke="'+weaponColor+'" stroke-width="3"/><path d="M0 -14 L0 43" stroke="#a57b4f" stroke-width="6"/><path d="M0 -47 L0 -19" stroke="#fff" stroke-width="2"/><path d="M-8 17 L8 17" stroke="'+weaponColor+'" stroke-width="3"/></g>';
  if(id==='frostbite_edge')return '<g transform="translate(181 191) rotate(22)"><path d="M0 -48 L14 -20 L9 10 L0 24 L-9 10 L-14 -20 Z" fill="#9fe5f1" stroke="'+weaponColor+'" stroke-width="3"/><path d="M0 -42 L3 -8 L0 17 L-5 -12 Z" fill="#f1ffff"/><path d="M-12 18 L12 18 L8 24 L-8 24 Z" fill="#9caeb4"/><path d="M0 24 L0 43" stroke="#5f7d8e" stroke-width="6"/></g>';
  if(id==='venom_fang')return '<g transform="translate(181 191) rotate(25)"><path d="M0 24 Q-12 -2 0 -43 Q18 -22 8 9 Z" fill="#80b66d" stroke="'+weaponColor+'" stroke-width="3"/><path d="M3 12 Q13 -14 4 -31" fill="none" stroke="#d7f0a5" stroke-width="3"/><path d="M-10 18 L11 18 L8 24 L-8 24 Z" fill="#554d43"/><path d="M0 24 L0 43" stroke="#5e764d" stroke-width="6"/></g>';
  if(id==='rootbreaker_axe')return '<g transform="translate(181 191) rotate(22)"><path d="M0 -36 L4 32" stroke="#79533a" stroke-width="8"/><path d="M2 -32 Q-30 -50 -25 -12 Q-12 -2 3 -13 Q18 -2 30 -16 Q35 -48 2 -32 Z" fill="#9aaba0" stroke="'+weaponColor+'" stroke-width="4"/><path d="M-22 -18 Q-8 -27 1 -20 Q15 -28 27 -20" fill="none" stroke="#d8e5d7" stroke-width="3"/></g>';
  if(id==='dusk_reaper')return '<g transform="translate(181 191) rotate(18)"><path d="M0 -34 L0 43" stroke="#66536f" stroke-width="7"/><path d="M0 -36 Q-8 -63 20 -58 Q42 -53 32 -29 Q18 -11 2 -18 Q18 -31 22 -44 Q5 -46 0 -36 Z" fill="#5e477a" stroke="'+weaponColor+'" stroke-width="4"/><path d="M3 -34 Q17 -54 29 -45" fill="none" stroke="#e8c8ff" stroke-width="3"/><circle cx="7" cy="-27" r="5" fill="#b98be8"/></g>';
  if(id==='branch_fang')return '<g transform="translate(181 191) rotate(25)"><path d="M0 22 L-9 -16 L0 -37 L9 -16 Z" fill="#d7ded1" stroke="'+weaponColor+'" stroke-width="3"/><path d="M-10 12 L10 12 L7 19 L-7 19 Z" fill="#9b754a"/><path d="M0 19 L0 40" stroke="#76523c" stroke-width="6"/></g>';
  return '<g transform="translate(181 191) rotate(25)"><path d="M0 22 L-10 -15 L0 -38 L10 -15 Z" fill="#d4dfdc" stroke="'+weaponColor+'" stroke-width="3"/><path d="M-12 14 L12 14 L8 21 L-8 21 Z" fill="'+trim+'"/><path d="M0 21 L0 42" stroke="#795940" stroke-width="6"/></g>';
 })();
 const element=weapon?.element||({branch_fang:'風',ancient_king_blade:'光',ember_sabre:'炎',storm_lance:'雷',frostbite_edge:'氷',venom_fang:'毒',rootbreaker_axe:'地',dusk_reaper:'闇'}[weapon?.recipeId]||null);
 const elementEffects={
  '炎':'<path d="M-18 17 Q-32 -2 -15 -18 Q-17 -5 -5 -11 Q-3 -27 8 -35 Q6 -13 20 -8 Q32 8 15 19" fill="none" stroke="#ff8b45" stroke-width="5" stroke-linecap="round"/><path d="M-9 14 Q-14 1 -3 -8 Q-2 2 8 -3 Q17 6 7 15" fill="none" stroke="#ffe7a1" stroke-width="3"/><path d="M-27 -4 L-33 -13 M25 5 L33 -2 M-20 25 L-25 33" stroke="#ffc16b" stroke-width="3" stroke-linecap="round"/>',
  '氷':'<path d="M-21 -7 L-28 -17 M-21 -7 L-8 -13 M-21 -7 L-22 7 M19 4 L29 -5 M19 4 L31 12 M19 4 L15 18" stroke="#b9f5ff" stroke-width="3" stroke-linecap="round"/><path d="M-26 23 L-17 8 L-8 23 Z M22 -24 L30 -10 L14 -10 Z" fill="#a5ebf6" opacity=".85" stroke="#e9ffff" stroke-width="2"/><circle cx="-2" cy="-27" r="3" fill="#efffff"/><circle cx="27" cy="24" r="2.5" fill="#b9f5ff"/>',
  '雷':'<path d="M-16 -24 L-5 -10 L-13 -2 L2 8 L-5 19 L12 30" fill="none" stroke="#ffe66b" stroke-width="4" stroke-linejoin="round"/><path d="M17 -25 L11 -13 L20 -6 L11 2" fill="none" stroke="#fff7bc" stroke-width="2.5" stroke-linejoin="round"/><path d="M-28 10 L-20 6 L-22 15 M28 -5 L21 -1 L24 7" stroke="#9be8ff" stroke-width="3" fill="none"/>',
  '毒':'<path d="M-25 12 Q-35 -5 -21 -14 Q-9 -20 -13 -5 Q-18 4 -8 9 M13 -9 Q20 -24 29 -14 Q35 -4 23 1 Q13 7 18 18" fill="none" stroke="#9bdd76" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="-22" cy="-22" r="5" fill="#b6ef78" opacity=".8"/><circle cx="25" cy="23" r="4" fill="#8acb63" opacity=".8"/><circle cx="2" cy="-29" r="3" fill="#d9ffa0"/>',
  '風':'<path d="M-32 -10 Q-8 -26 15 -13 Q28 -6 35 -16 M-31 5 Q-5 -6 17 4 Q29 10 35 2 M-22 20 Q-4 11 12 20" fill="none" stroke="#a8e8ce" stroke-width="3.5" stroke-linecap="round"/><path d="M-8 -27 Q-2 -35 5 -33 M19 27 Q27 22 32 25" fill="none" stroke="#e0fff0" stroke-width="2.5"/>',
  '地':'<path d="M-27 11 L-18 -6 L-7 8 Z M17 -17 L29 -2 L13 3 Z M-4 28 L6 11 L17 29 Z" fill="#b7a17a" stroke="#e7d2a5" stroke-width="2"/><path d="M-31 -18 L-20 -24 L-14 -13 M24 17 L34 12" stroke="#d1bd91" stroke-width="3" stroke-linecap="round"/>',
  '光':'<circle cx="0" cy="0" r="34" fill="none" stroke="#ffe8a0" stroke-width="2" opacity=".8"/><path d="M0 -39 L5 -10 L18 -18 L10 -4 L38 0 L10 5 L18 18 L5 10 L0 39 L-5 10 L-18 18 L-10 5 L-38 0 L-10 -5 L-18 -18 L-5 -10 Z" fill="#fff1b5" opacity=".7"/><circle cx="0" cy="0" r="7" fill="#fffce4"/><path d="M-31 -26 L-25 -31 M29 24 L34 19" stroke="#fff8d7" stroke-width="3"/>',
  '闇':'<path d="M-26 18 Q-41 2 -25 -15 Q-13 -29 -4 -16 Q7 -3 -5 6 Q-17 15 -8 27 M17 -27 Q33 -16 26 -2 Q20 10 31 18" fill="none" stroke="#a987dc" stroke-width="6" stroke-linecap="round" opacity=".78"/><circle cx="-23" cy="-25" r="5" fill="#7e60ad" opacity=".8"/><circle cx="25" cy="27" r="4" fill="#c5a0f2"/><path d="M-6 -35 L-2 -27 L6 -25 L-2 -21 L-6 -13 L-10 -21 L-18 -25 L-10 -27 Z" fill="#dbc2ff"/>'
 };
 const elementClass={'炎':'fire','氷':'ice','雷':'lightning','毒':'poison','風':'wind','地':'earth','光':'light','闇':'dark'};
 const rarityClassName={'一般':'common','希少':'uncommon','レア':'rare','超レア':'epic','伝説':'legendary'};
 const weaponEffect=weapon&&elementEffects[element]
  ? '<g class="lq-weapon-effect lq-effect-'+elementClass[element]+' lq-rarity-'+(rarityClassName[weapon.rarity]||'common')+'" transform="translate(181 151)">'+elementEffects[element]+'</g>'
  : '';
 const moodBrows=a.style==='brave'?'M99 80 L113 84 M127 84 L141 80':a.style==='mysterious'?'M99 81 Q106 76 113 81 M127 81 Q134 76 141 81':'M99 82 Q106 79 113 82 M127 82 Q134 79 141 82';
 const outfit='<path d="M88 126 Q120 111 152 126 L174 216 Q120 245 66 216 Z" fill="'+cloth+'" stroke="'+trim+'" stroke-width="4"/><path d="M120 130 L120 222" stroke="'+trim+'" stroke-width="3"/><path d="M87 142 L65 158 L48 221 L65 228 L91 176 M153 142 L175 158 L192 221 L175 228 L149 176" fill="'+cloth+'" stroke="'+trim+'" stroke-width="4"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" role="img" aria-label="'+escapeXml((races[a.race]||races.human).name)+'の冒険者アバター">'+
 '<rect x="7" y="7" width="226" height="266" rx="24" fill="#20352e" stroke="#59715c" stroke-width="2"/>'+
 '<circle cx="120" cy="108" r="91" fill="#314a3c"/><path d="M25 232 Q120 180 215 232 L215 272 L25 272 Z" fill="#182823"/>'+rarityAura+enhancementFx+
 tail+
 '<path d="M69 252 L91 204 L117 210 L112 265 L70 265 Z M123 210 L149 204 L171 252 L170 265 L128 265 Z" fill="#3c4142" stroke="#9a9b83" stroke-width="3"/>'+
 outfit+
 '<path d="M45 217 L59 154 Q66 132 88 127 L97 157 L80 226 Z M195 217 L181 154 Q174 132 152 127 L143 157 L160 226 Z" fill="'+cloth+'" stroke="'+trim+'" stroke-width="4"/>'+
 armArmor+bodyArmor+legArmor+
 '<path d="M96 117 L144 117 L149 139 Q120 157 91 139 Z" fill="'+skin+'"/>'+
 hairBack+ears+
 '<ellipse cx="120" cy="83" rx="39" ry="48" fill="'+skin+'" stroke="#8d6b58" stroke-width="2"/>'+
 '<path d="M87 93 Q91 111 105 117 M153 93 Q149 111 135 117" fill="none" stroke="#bd9277" stroke-width="2"/>'+
 hairTop+fringe+headArmor+
 '<path d="'+moodBrows+'" fill="none" stroke="'+hair+'" stroke-width="3" stroke-linecap="round"/>'+
 '<ellipse cx="106" cy="91" rx="5" ry="6" fill="'+eye+'"/><ellipse cx="134" cy="91" rx="5" ry="6" fill="'+eye+'"/><circle cx="107" cy="90" r="1.8" fill="#fff"/><circle cx="135" cy="90" r="1.8" fill="#fff"/>'+
 '<path d="M120 93 L116 107 L122 109" fill="none" stroke="#a57961" stroke-width="2" stroke-linecap="round"/>'+
 (a.style==='cheerful'?'<path d="M108 116 Q120 130 132 116" fill="none" stroke="#9b5554" stroke-width="3" stroke-linecap="round"/>':'<path d="M110 119 Q120 124 130 119" fill="none" stroke="#9b5554" stroke-width="3" stroke-linecap="round"/>')+
 beard+accessory+weaponEffect+weaponGraphic+
 (eq.head?'<text x="120" y="42" text-anchor="middle" font-size="12" fill="#fff">◆</text>':'')+
 '<rect x="17" y="240" width="206" height="23" rx="11" fill="#101b17" opacity=".88"/><text x="120" y="256" text-anchor="middle" font-size="10" fill="#e8d6a5">'+escapeXml((races[a.race]||races.human).name+' / '+(classes[a.job]||classes.warrior).name)+'</text>'+
 '</svg>';
}
function renderEquipmentSummary(s){
 const box=$('#heroEquipmentSummary');if(!box)return;
 const eq=equippedItems(s);
 box.replaceChildren();
 ['weapon','head','body','arms','legs','accessory'].forEach(slot=>{
  const item=eq[slot],tag=document.createElement('span');tag.className='avatar-gear-tag'+(item?' equipped':'');
  if(item)tag.dataset.rarity=item.rarity||'一般';
  const stage=item?' · '+(item.rarity||'一般')+' +'+(Number(item.enhanceLevel)||0):'';
  const attribute=item?.element?' ／ '+item.element+'属性':'';
  tag.textContent=(item?.emoji||'—')+' '+slotLabels[slot]+': '+(item?.name||'未装備')+stage+attribute;
  box.appendChild(tag);
 });
}
function renderAvatarViews(s,avatar){
 const svg=avatarSvg(s,avatar);
 const hero=$('#heroAvatarCanvas'),preview=$('#avatarPreviewCanvas');
 if(hero)hero.innerHTML=svg;
 if(preview)preview.innerHTML=svg;
 renderEquipmentSummary(s);
}
function draftAvatar(){
 return{race:$('#avatarRace').value,job:$('#avatarClass').value,hair:$('#avatarHair').value,hairColor:$('#avatarHairColor').value,eyes:$('#avatarEyes').value,style:$('#avatarStyle').value};
}
function renderDraftPreview(){
 const s=read(),a=draftAvatar();
 $('#avatarFace').textContent=(races[a.race]||races.human).face;
 $('#avatarPreviewName').textContent=s.name||'名もなき冒険者';
 $('#avatarPreviewMeta').textContent=(races[a.race]||races.human).name+'・'+(classes[a.job]||classes.warrior).name+' ／ '+(races[a.race]||races.human).trait;
 $('#avatarPreviewCanvas').innerHTML=avatarSvg(s,a);
}
window.LQAvatar={getBonuses,level,skills,races,classes,avatarSvg};
function render(){
 const s=read(),a={...defaults,...(s.avatar||{})},bonuses=getBonuses(s),points=Math.max(0,level(s)-1),selected=s.avatarSkills||{},spent=Object.values(selected).filter(Boolean).length,remaining=Math.max(0,points-spent);
 $('#avatarRace').value=a.race;$('#avatarClass').value=a.job;$('#avatarHair').value=a.hair;$('#avatarHairColor').value=a.hairColor;$('#avatarEyes').value=a.eyes;$('#avatarStyle').value=a.style;
 $('#avatarFace').textContent=bonuses.race.face;$('#avatarPreviewName').textContent=s.name||'名もなき冒険者';$('#avatarPreviewMeta').textContent=bonuses.raceName+'・'+bonuses.jobName+' ／ '+bonuses.trait;
 renderAvatarViews(s,a);
 $('#skillPoints').textContent=remaining;
 $('#skillGrid').innerHTML=skills.map(sk=>'<article class="skill-card '+(selected[sk.id]?'learned':'')+'"><div class="skill-card-head"><b>'+sk.name+'</b><small>'+sk.type+'</small></div><p>'+sk.desc+'</p><button type="button" data-skill="'+sk.id+'" '+(selected[sk.id]||remaining<1?'disabled':'')+'>'+(selected[sk.id]?'習得済み':'習得する · 1 pt')+'</button></article>').join('');
 $('#skillGrid').querySelectorAll('[data-skill]').forEach(btn=>btn.addEventListener('click',()=>{const state=read();state.avatarSkills||={};if(state.avatarSkills[btn.dataset.skill])return;const used=Object.values(state.avatarSkills).filter(Boolean).length;if(level(state)-1-used<1){$('#skillStatus').textContent='スキルポイントが足りません。レベルアップで獲得できます。';return}state.avatarSkills[btn.dataset.skill]=true;write(state);$('#skillStatus').textContent='スキルを習得した！効果がゲームに反映されます。';render()}));
 let summary=document.querySelector('#avatarEffectSummary');
 if(!summary){summary=document.createElement('div');summary.id='avatarEffectSummary';summary.className='avatar-effect-summary';$('#avatarCustomization').appendChild(summary)}
 const lines=['種族：'+bonuses.race.effect,'職業：'+bonuses.job.effect];
 skills.filter(sk=>selected[sk.id]).forEach(sk=>lines.push(sk.name+'：'+sk.desc));
 summary.replaceChildren();
 const heading=document.createElement('b');heading.textContent='現在の能力補正';summary.appendChild(heading);
 lines.forEach(line=>{const p=document.createElement('p');p.textContent=line;summary.appendChild(p)});
}
$('#saveAvatar').addEventListener('click',()=>{const s=read();s.avatar=draftAvatar();write(s);$('#avatarSaveStatus').textContent='冒険者の外見・職業を保存しました。アバターと装備表示を更新しました。';render()});
['avatarRace','avatarClass','avatarHair','avatarHairColor','avatarEyes','avatarStyle'].forEach(id=>$('#'+id).addEventListener('change',renderDraftPreview));
$('#resetSkills').addEventListener('click',()=>{const s=read();s.avatarSkills={};write(s);$('#skillStatus').textContent='スキル構成をリセットしました。ポイントは返却されています。';render()});
window.addEventListener('lifequest-state-updated',render);
render();
})();