(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>localStorage.setItem('lifeQuest',JSON.stringify(s));
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fields=[['toeic','TOEIC'],['exam','受験'],['startup','起業'],['research','研究'],['workMinutes','バイト'],['game','ゲーム上限']];
const today=new Date(),todayKey=key(today),day=today.getDay(),weekKey=key(monday(today));
const isWeekend=day===0||day===6;
const eventTitle=day===6?'境界の森・土曜遠征':'星降る高原・日曜大遠征';
const eventIcon=day===6?'🌲':'🌠';
$('#weekendIcon').textContent=eventIcon;
$('#weekendDay').textContent=day===6?'SATURDAY EXPEDITION':day===0?'SUNDAY GRAND EXPEDITION':'WEEKEND CHALLENGE';
$('#weekendTitle').textContent=isWeekend?eventTitle:'週末イベント';
$('#weekendDescription').textContent=isWeekend?'今週の積み重ねをスコアに変えて、遠征報酬を獲得しよう。':'土曜日・日曜日に開催。各日1回ずつ参加できます。';
const ranks=[
 {min:95,rank:'S',points:4,xp:16},
 {min:85,rank:'A',points:3,xp:14},
 {min:70,rank:'B',points:2,xp:12},
 {min:50,rank:'C',points:1,xp:10},
 {min:0,rank:'D',points:0,xp:8}
];
function calculateScore(s){
 const plan=s.weeklyPlans?.[weekKey]?.days||{};
 let possible=0,earned=0,plannedCells=0;
 for(let i=0;i<=((day+6)%7);i++){
  const date=key(addDays(monday(today),i)),targets=plan[date]||{},actual=s.days?.[date]||{};
  fields.forEach(([id])=>{
   const goal=Math.max(0,Number(targets[id])||0);
   if(goal<=0)return;
   const done=Math.max(0,Number(actual[id])||0);
   possible+=goal;plannedCells++;
   if(id==='game')earned+=Math.max(0,goal-Math.max(0,done-goal));
   else earned+=Math.min(goal,done);
  });
 }
 const avatarBonus=window.LQAvatar?.getBonuses(s)||{},planningBonus=Number(avatarBonus.weekendScore)||0;
 if(possible===0)return{score:Math.min(100,50+planningBonus),planned:0,earned:0,fallback:true,planningBonus};
 return{score:Math.max(0,Math.min(100,Math.round(earned/possible*100)+planningBonus)),planned:possible,earned:Math.round(earned),fallback:false,cells:plannedCells,planningBonus};
}
function updateStats(s){
 $('#points').textContent=Number(s.points)||0;
 $('#tickets').textContent=Number(s.tickets)||0;
 $('#huntTickets').textContent=Number(s.tickets)||0;
 const xp=Number(s.xp)||0;$('#level').textContent=1+Math.floor(xp/100);
 $('#xpBar').style.width=(xp%100)+'%';$('#xpText').textContent=(xp%100)+' / 100 XP';
 const entries=Object.entries(s.materials||{});
 $('#materials').textContent=entries.length?entries.map(([k,v])=>k+' × '+v).join('　／　'):'まだ素材はありません。';
 window.dispatchEvent(new Event('lifequest-state-updated'));
}
function render(){
 const s=read();s.weekendEvents||={};
 const existing=s.weekendEvents[todayKey];
 const button=$('#runWeekend'),scoreboard=$('#weekendScoreboard'),result=$('#weekendResult');
 if(!isWeekend){
  button.disabled=true;button.textContent='週末イベント開催日ではありません';
  scoreboard.innerHTML='<div class="weekly-stat"><small>次回開催</small><strong>土曜日・日曜日</strong></div>';
  result.textContent='週末にもう一度チェックしよう。';return;
 }
 if(existing){
  button.disabled=true;button.textContent='本日の遠征は完了済み';
  scoreboard.innerHTML='<div class="weekend-result-rank"><strong>'+existing.rank+'</strong><span>'+existing.score+'点</span></div><div class="weekly-stat"><small>獲得報酬</small><strong>+'+existing.points+'pt / +'+existing.xp+'XP</strong></div>';
  result.textContent=eventTitle+' 完了！週末遠征メダル ×'+existing.medals+' を獲得済み。';
  return;
 }
 button.disabled=!s.dayClaims?.[todayKey];
 button.textContent=button.disabled?'先に今日の記録を保存':'週末遠征に出発';
 const score=calculateScore(s);
 scoreboard.innerHTML='<div class="weekly-stat"><small>現在の達成率</small><strong>'+score.score+'点</strong></div><div class="weekly-stat"><small>達成／計画</small><strong>'+(score.fallback?'計画未設定':score.earned+' / '+score.planned+'分')+'</strong></div>';
 result.textContent=score.fallback?'今週の計画が未設定のため、今回は基準スコア50点で評価します。次週から週間計画が反映されます。':'今週の計画達成率をもとにランクを判定します。ゲーム時間は設定した上限以内なら達成扱い、超過分は減点されます。';if(score.planningBonus)result.textContent+=' 計画術のスキル補正 +'+score.planningBonus+'点。';
 if(button.disabled)result.textContent+=' 先にデイリー画面で今日の記録を保存してください。';
}
$('#runWeekend').onclick=()=>{
 const s=read();s.weekendEvents||={};s.materials||={};
 if(!isWeekend||!s.dayClaims?.[todayKey]||s.weekendEvents[todayKey]){render();return}
 const outcome=calculateScore(s),reward=ranks.find(r=>outcome.score>=r.min)||ranks[ranks.length-1];
 s.points=(Number(s.points)||0)+reward.points;
 s.xp=(Number(s.xp)||0)+reward.xp;
 s.materials['週末遠征メダル']=(Number(s.materials['週末遠征メダル'])||0)+1;
 s.weekendEvents[todayKey]={title:eventTitle,score:outcome.score,rank:reward.rank,points:reward.points,xp:reward.xp,medals:1,at:new Date().toISOString(),fallback:outcome.fallback};
 write(s);updateStats(s);render();
 $('#weekendResult').textContent='遠征成功！ '+reward.rank+'ランク（'+outcome.score+'点）。報酬：+'+reward.points+'pt、+'+reward.xp+'XP、週末遠征メダル ×1。';
};
render();
})();