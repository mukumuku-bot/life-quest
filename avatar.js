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
{id:'forger',name:'鍛冶の勘',type:'工房',desc:'工房の必要素材を各種類さらに -1（最低1）。'},
{id:'collector',name:'収集家',type:'収集',desc:'狩猟限定副産物の抽選率 +5ポイント。'},
{id:'focus',name:'集中力',type:'日課',desc:'デイリー記録の保存時に追加XP +3。'},
{id:'planner',name:'計画術',type:'日課',desc:'週末イベントのスコア +5点。'}
];
const defaults={race:'human',job:'warrior',hair:'short',hairColor:'black',eyes:'blue',style:'calm'};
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
window.LQAvatar={getBonuses,level,skills,races,classes};
function render(){
 const s=read(),a={...defaults,...(s.avatar||{})},bonuses=getBonuses(s),points=Math.max(0,level(s)-1),selected=s.avatarSkills||{},spent=Object.values(selected).filter(Boolean).length,remaining=Math.max(0,points-spent);
 $('#avatarRace').value=a.race;$('#avatarClass').value=a.job;$('#avatarHair').value=a.hair;$('#avatarHairColor').value=a.hairColor;$('#avatarEyes').value=a.eyes;$('#avatarStyle').value=a.style;
 $('#avatarFace').textContent=bonuses.race.face;$('#avatarPreviewName').textContent=s.name||'名もなき冒険者';$('#avatarPreviewMeta').textContent=bonuses.raceName+'・'+bonuses.jobName+' ／ '+bonuses.trait;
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
$('#saveAvatar').addEventListener('click',()=>{const s=read();s.avatar={race:$('#avatarRace').value,job:$('#avatarClass').value,hair:$('#avatarHair').value,hairColor:$('#avatarHairColor').value,eyes:$('#avatarEyes').value,style:$('#avatarStyle').value};write(s);$('#avatarSaveStatus').textContent='冒険者の外見・職業を保存しました。能力補正も更新しました。';render()});
$('#resetSkills').addEventListener('click',()=>{const s=read();s.avatarSkills={};write(s);$('#skillStatus').textContent='スキル構成をリセットしました。ポイントは返却されています。';render()});
window.addEventListener('lifequest-state-updated',render);
render();
})();