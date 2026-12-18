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
 const headArmor=eq.head?'<path d="M78 78 Q78 23 120 22 Q163 24 163 78 L150 73 L145 57 L95 57 L90 74 Z" fill="#9ba9a2" stroke="'+trim+'" stroke-width="5"/><path d="M111 28 L120 17 L129 28" fill="none" stroke="'+trim+'" stroke-width="4"/>':'';
 const bodyArmor=eq.body?'<path d="M80 133 Q120 116 160 133 L151 207 Q120 222 89 207 Z" fill="#788c87" stroke="'+trim+'" stroke-width="5"/><path d="M98 145 L120 160 L142 145 M120 160 L120 205" fill="none" stroke="#d9c28a" stroke-width="3"/>':'';
 const armArmor=eq.arms?'<path d="M56 146 L70 150 L78 194 L64 202 Z M170 146 L184 150 L176 202 L162 194 Z" fill="#8d9b96" stroke="'+trim+'" stroke-width="3"/>':'';
 const legArmor=eq.legs?'<path d="M78 211 L111 214 L105 258 L72 258 Z M129 214 L162 211 L168 258 L135 258 Z" fill="#8d9b96" stroke="'+trim+'" stroke-width="3"/>':'';
 const accessory=eq.accessory?'<path d="M103 143 L120 164 L137 143" fill="none" stroke="'+trim+'" stroke-width="4"/><path d="M120 161 L129 171 L120 183 L111 171 Z" fill="#6dc5bc" stroke="'+trim+'" stroke-width="3"/>':'';
 const weapon=eq.weapon;
 const weaponEmoji=weapon?.emoji||({warrior:'⚔️',ranger:'🏹',mage:'🪄',alchemist:'⚗️'}[a.job]||'⚔️');
 const weaponBadge='<g transform="translate(171 125)"><circle cx="0" cy="0" r="23" fill="#15241f" stroke="'+trim+'" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-size="24">'+escapeXml(weaponEmoji)+'</text></g>';
 const weaponName=weapon?.name||({warrior:'訓練剣',ranger:'狩猟弓',mage:'魔術杖',alchemist:'錬金フラスコ'}[a.job]||'武器');
 const moodBrows=a.style==='brave'?'M99 80 L113 84 M127 84 L141 80':a.style==='mysterious'?'M99 81 Q106 76 113 81 M127 81 Q134 76 141 81':'M99 82 Q106 79 113 82 M127 82 Q134 79 141 82';
 const outfit='<path d="M88 126 Q120 111 152 126 L174 216 Q120 245 66 216 Z" fill="'+cloth+'" stroke="'+trim+'" stroke-width="4"/><path d="M120 130 L120 222" stroke="'+trim+'" stroke-width="3"/><path d="M87 142 L65 158 L48 221 L65 228 L91 176 M153 142 L175 158 L192 221 L175 228 L149 176" fill="'+cloth+'" stroke="'+trim+'" stroke-width="4"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" role="img" aria-label="'+escapeXml((races[a.race]||races.human).name)+'の冒険者アバター">'+
 '<rect x="7" y="7" width="226" height="266" rx="24" fill="#20352e" stroke="#59715c" stroke-width="2"/>'+
 '<circle cx="120" cy="108" r="91" fill="#314a3c"/><path d="M25 232 Q120 180 215 232 L215 272 L25 272 Z" fill="#182823"/>'+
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
 beard+accessory+weaponBadge+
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
  tag.textContent=(item?.emoji||'—')+' '+slotLabels[slot]+': '+(item?.name||'未装備');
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