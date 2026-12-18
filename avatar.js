(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>{localStorage.setItem('lifeQuest',JSON.stringify(s));window.dispatchEvent(new Event('lifequest-state-updated'))};
const races={human:{name:'人間',face:'🧑',trait:'成長の柔軟性'},elf:{name:'エルフ',face:'🧝',trait:'自然との親和性'},beast:{name:'獣人',face:'🐺',trait:'野生の直感'},dwarf:{name:'ドワーフ',face:'🧔',trait:'頑丈な体躯'}};
const classes={warrior:'剣士',ranger:'レンジャー',mage:'魔術師',alchemist:'錬金術師'};
const skills=[
{id:'keen_eye',name:'観察眼',type:'探索',desc:'探索の発見を記録する冒険者向けスキル。'},
{id:'fieldcraft',name:'野外知識',type:'探索',desc:'地域の素材や生態系への理解を深める。'},
{id:'slayer',name:'狩人の心得',type:'討伐',desc:'モンスターとの遭遇経験を積むための心得。'},
{id:'elemental',name:'属性研究',type:'討伐',desc:'属性相性と状態異常を研究する。'},
{id:'forger',name:'鍛冶の勘',type:'工房',desc:'装備製作・強化を極める職人技能。'},
{id:'collector',name:'収集家',type:'収集',desc:'素材・モンスター図鑑の完成を目指す。'},
{id:'focus',name:'集中力',type:'日課',desc:'日々の努力を継続するための精神技能。'},
{id:'planner',name:'計画術',type:'日課',desc:'週間計画を立てて行動するための技能。'}
];
const defaults={race:'human',job:'warrior',hair:'short',hairColor:'black',eyes:'blue',style:'calm'};
const skillCost=1;
function level(s){return 1+Math.floor((Number(s.xp)||0)/100)}
function render(){
 const s=read(),a={...defaults,...(s.avatar||{})},points=Math.max(0,level(s)-1),spent=Object.values(s.avatarSkills||{}).reduce((n,v)=>n+(v?1:0),0),remaining=Math.max(0,points-spent);
 $('#avatarRace').value=a.race;$('#avatarClass').value=a.job;$('#avatarHair').value=a.hair;$('#avatarHairColor').value=a.hairColor;$('#avatarEyes').value=a.eyes;$('#avatarStyle').value=a.style;
 $('#avatarFace').textContent=races[a.race]?.face||'🧑';$('#avatarPreviewName').textContent=s.name||'名もなき冒険者';$('#avatarPreviewMeta').textContent=(races[a.race]?.name||'人間')+'・'+(classes[a.job]||'剣士')+' ／ '+(races[a.race]?.trait||'');
 $('#skillPoints').textContent=remaining;
 const selected=s.avatarSkills||{};
 $('#skillGrid').innerHTML=skills.map(sk=>'<article class="skill-card '+(selected[sk.id]?'learned':'')+'"><div class="skill-card-head"><b>'+sk.name+'</b><small>'+sk.type+'</small></div><p>'+sk.desc+'</p><button type="button" data-skill="'+sk.id+'" '+(selected[sk.id]||remaining<skillCost?'disabled':'')+'>'+(selected[sk.id]?'習得済み':'習得する · 1 pt')+'</button></article>').join('');
 $('#skillGrid').querySelectorAll('[data-skill]').forEach(btn=>btn.addEventListener('click',()=>{const state=read();state.avatarSkills||={};if(state.avatarSkills[btn.dataset.skill])return;const used=Object.values(state.avatarSkills).filter(Boolean).length;if(level(state)-1-used<1){$('#skillStatus').textContent='スキルポイントが足りません。レベルアップで獲得できます。';return}state.avatarSkills[btn.dataset.skill]=true;write(state);$('#skillStatus').textContent='スキルを習得した！';render()}));
}
$('#saveAvatar').addEventListener('click',()=>{const s=read();s.avatar={race:$('#avatarRace').value,job:$('#avatarClass').value,hair:$('#avatarHair').value,hairColor:$('#avatarHairColor').value,eyes:$('#avatarEyes').value,style:$('#avatarStyle').value};write(s);$('#avatarSaveStatus').textContent='冒険者の外見・職業を保存しました。';render()});
$('#resetSkills').addEventListener('click',()=>{const s=read();s.avatarSkills={};write(s);$('#skillStatus').textContent='スキル構成をリセットしました。ポイントは返却されています。';render()});
window.addEventListener('lifequest-state-updated',render);
render();
})();