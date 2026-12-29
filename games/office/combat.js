(function(root){
'use strict';
const roster=[
 {name:'推事型男主管',title:'「順手幫一下」專家',scene:0,hp:150,pace:2100,quotes:['這個你比較會，順便幫我做。','都是同事，有必要分這麼清楚？'],color:'#607d82',age:32},
 {name:'搶功型女主管',title:'成果永遠有她一份',scene:1,hp:180,pace:1950,quotes:['我只是幫你把成果報告給主管。','你不要這麼計較，好嗎？'],color:'#8c657c',age:34,female:true},
 {name:'甩鍋型男主管',title:'責任轉接中',scene:2,hp:200,pace:1800,quotes:['這不是你確認過的嗎？','我有說過啊，是你沒聽清楚。'],color:'#9b8264',age:29},
 {name:'工具倫主管',title:'特別關卡・輪到我守這關',scene:2,hp:230,pace:1700,quotes:['這一關由我守住。','先看清楚，再出手。','輪到你了。'],color:'#424b58'},
 {name:'控制型女主管',title:'54 歲・把關心變成壓力',scene:0,hp:260,pace:1600,quotes:['你有沒有生小孩？小孩也是需要養。','你不做，別人也做。','抗壓性不夠，怎麼升遷？'],color:'#614961',age:54,female:true,boss:true},
 {name:'壓榨型男主管',title:'57 歲・最後一道下班關卡',scene:1,hp:320,pace:1450,quotes:['你只是一個螺絲釘。','公司栽培你，你就這樣回報？','年輕人不要只想準時下班。'],color:'#3f5068',age:57,boss:true},
 {name:'藍衣主管',title:'單人戰・看動作找破綻',scene:0,hp:260,pace:1500,quotes:[],color:'#3069a0',age:35,boss:true,solo:true}
];
const fallSequences=[{"name":"側摔","offset":0,"durations":[120,120,120,140,160,180,580,180,180,180,180,160],"total":2300,"groundFrame":6},{"name":"後摔","offset":12,"durations":[120,150,160,180,600,240,240,210],"total":1900,"groundFrame":4},{"name":"前撲","offset":20,"durations":[120,150,160,180,600,240,240,210],"total":1900,"groundFrame":4},{"name":"仰倒","offset":28,"durations":[120,150,160,180,600,240,240,210],"total":1900,"groundFrame":4},{"name":"蜷倒","offset":36,"durations":[120,150,160,180,600,240,240,210],"total":1900,"groundFrame":4}];
function fallFrame(variant,elapsed,defeated=false){const seq=fallSequences[variant];let remaining=Math.max(0,elapsed),index=0;while(index<seq.durations.length-1&&remaining>=seq.durations[index]){remaining-=seq.durations[index++];}if(defeated)index=Math.min(index,seq.groundFrame);return seq.offset+index;}
const directions=['left','right','up','down'];
const evadeChances=[0,.06,.11,.16,.21,.26,.27];
function enemyDodgeFrame(elapsed,dir){
 if(elapsed<0||elapsed>=600)return -1;
 const sequence=[0,1,2,1,0];
 const phase=elapsed<90?0:elapsed<210?1:elapsed<390?2:elapsed<510?3:4;
 return (dir>0?0:3)+sequence[phase];
}
const strikes={jab:{label:'直拳',target:'face',damage:8,cost:8},body:{label:'腹部勾拳',target:'body',damage:11,cost:11},arm:{label:'敲手臂',target:'arm',damage:7,cost:9},slap:{label:'巴掌',target:'face',damage:6,cost:8}};
const autoStrikes=['jab','body','arm','slap','jab','body'];
const heavyMoves=[{id:'fist',weapon:'fist',label:'徒手重拳'},{id:'chairSide',weapon:'chair',label:'椅子砸擊'},{id:'laptop',weapon:'laptop',label:'筆電砸擊'}];
function pickHeavyMove(random=Math.random){return heavyMoves[Math.min(2,Math.floor(Math.max(0,random())*3))];}
class Gesture {
 constructor(){this.reset();}
 reset(){this.id=null;this.moved=false;}
 begin(id,x,y,t){if(this.id!==null)return false;Object.assign(this,{id,x,y,t,moved:false});return true;}
 move(id,x,y){if(id!==this.id)return null;const dx=x-this.x,dy=y-this.y;if(Math.hypot(dx,dy)<28||this.moved)return null;this.moved=true;return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}
 end(id,x,y,t){if(id!==this.id)return null;const result=this.move(id,x,y)||(!this.moved?(t-this.t>=650?'heavy':t-this.t<320?'punch':null):null);this.reset();return result;}
}
class Fight {
 constructor(random=Math.random){this.random=random;this.reset();}
 reset(stage=0,practice=false,hard=false){const maxEnemy=hard?160:roster[stage].hp;Object.assign(this,{stage,practice,hard,status:'ready',hp:hard?80:100,stamina:100,enemy:maxEnemy,maxEnemy,combo:0,best:0,score:0,time:0,lastPunch:-1000,strikeStep:0,lastStrike:null,slapSequence:null,dodgeUntil:0,dodgeDir:'',dodgeAt:-1000,counterUntil:0,nextAttack:hard?2200:1700,nextGuard:950,attack:null,hardStep:0,hardDodgedFirst:false,hardLastSafe:'',feedback:'',feedbackUntil:0,events:[],guardAt:-1000,guardUntil:0,guardCount:0,guardBreaks:0,staggerUntil:0,enemyEvadeAt:-1000,enemyEvadeUntil:0,enemyEvadeCooldownUntil:600,enemyEvadeDir:1,enemyEvades:0,downAt:-10000,downUntil:0,fallVariant:0,fallCount:0,hits:0,dodges:0,damageTaken:0});}
 start(){this.status='playing';}
 emit(type,text,meta={}){this.events.push({type,text,...meta});if(type==='whiff'){this.feedback='';this.feedbackUntil=this.time;return;}if(text){this.feedback=text;this.feedbackUntil=this.time+800;}}
 pause(){if(this.status==='playing')this.status='paused';else if(this.status==='paused')this.status='playing';}
 triggerEnemyEvade(delay=0){this.enemyEvadeAt=this.time+delay;this.enemyEvadeUntil=this.enemyEvadeAt+600;this.enemyEvadeCooldownUntil=this.time+1800-this.stage*130;this.enemyEvadeDir=this.enemyEvades++%2?1:-1;}
 planAttack(kind,at){this.attack={safe:directions[Math.min(3,Math.floor(this.random()*4))],at,started:this.time,kind};this.emit('warning',kind==='guardCounter'?'主管防禦後準備反擊':'主管準備攻擊');}
 planHardAttack(step){this.hardStep=step;this.planAttack(step===1?'hardFeint':'hardChase',this.time+650);if(step===1){this.hardDodgedFirst=false;const current=directions.indexOf(this.attack.safe);this.attack.feintSafe=directions[(current+1+Math.floor(this.random()*3))%4];this.attack.feintAt=this.attack.at-330;this.emit('hardWarning','主管要變向，等箭頭定向再閃！');}else{const current=directions.indexOf(this.hardLastSafe);this.attack.safe=directions[(current+2)%4];this.emit('hardWarning','第二拳追擊！再看一次箭頭');}}
 tickHard(){const attack=this.attack;if(attack?.feintAt&&!attack.feinted&&this.time>=attack.feintAt){attack.safe=attack.feintSafe;attack.feinted=true;this.emit('feint','變向！現在看箭頭滑動');}if(attack&&this.time>=attack.at){const safe=this.dodgeDir===attack.safe&&this.dodgeAt>=attack.at-220&&this.dodgeAt<=attack.at&&this.time<=this.dodgeUntil;const step=this.hardStep;this.hardLastSafe=attack.safe;if(safe){this.dodges++;this.score+=200;if(step===1){this.hardDodgedFirst=true;this.emit('evade','第一拳閃過！準備第二拳');}else if(this.hardDodgedFirst){this.counterUntil=this.time+1000;this.emit('evade','雙閃成功！一秒內反擊');}else this.emit('evade','閃過追擊！下回合再找破綻');}else if(!this.practice){this.hp=Math.max(0,this.hp-24);this.damageTaken+=24;this.combo=0;this.emit('hurt',step===1?'變向拳命中！滑動太早或方向錯誤':'追擊命中！重新看箭頭');if(!this.hp){this.status='lost';this.emit('lose','先休息，再把界線找回來。');}}this.attack=null;if(this.status==='playing'){if(step===1)this.planHardAttack(2);else{this.hardStep=0;this.nextAttack=this.time+1900;}}return;}if(!this.attack&&this.hardStep===0&&this.time>=this.nextAttack)this.planHardAttack(1);}
 punch(heavy=false,style='auto',inSequence=false){if(this.status!=='playing'||this.time<this.downUntil||this.time-this.lastPunch<145||(this.slapSequence&&!inSequence))return false;
 const strike=heavy?'heavy':style==='auto'?autoStrikes[this.strikeStep%autoStrikes.length]:strikes[style]?style:'jab';const move=strikes[strike];const target=heavy?(heavy==='chair'?'body':'face'):move.target;
 const cost=heavy?(heavy==='chair'?42:heavy==='laptop'?35:30):move.cost;if(this.stamina<(strike==='slap'&&!inSequence?cost*3:cost)){this.emit('tired','喘口氣，體力正在恢復');return false;}
 this.lastPunch=this.time;this.stamina-=cost;if(!heavy)this.strikeStep++;if(strike==='slap'&&!inSequence)this.slapSequence={remaining:2,next:this.time+210};const slapIndex=strike==='slap'?(inSequence?4-this.slapSequence.remaining:1):0;this.lastStrike={id:strike,target,hand:this.strikeStep%2,slapIndex,at:this.time,outcome:'pending'};const counter=this.time<this.counterUntil;const hitMeta={strike,target,hand:this.lastStrike.hand,slapIndex};
 if(this.hard&&!counter){this.combo=0;if(this.time>=this.enemyEvadeUntil)this.triggerEnemyEvade();this.lastStrike.outcome='whiff';this.emit('whiff','',hitMeta);return true;}
 if(this.time>=this.enemyEvadeAt&&this.time<this.enemyEvadeUntil&&!counter){this.combo=0;this.lastStrike.outcome='whiff';this.emit('whiff','',hitMeta);return true;}
 if(!counter&&evadeChances[this.stage]>0&&this.time>=this.enemyEvadeCooldownUntil&&this.random()<evadeChances[this.stage]){this.triggerEnemyEvade();this.combo=0;this.lastStrike.outcome='whiff';this.emit('whiff','',hitMeta);return true;}
 const guarded=this.time<this.guardUntil&&!counter&&!heavy;
 if(guarded&&strike!=='body'&&strike!=='arm'){this.combo=0;this.lastStrike.outcome='blocked';if(!this.attack||this.attack.kind!=='parry'){const at=Math.max(this.guardUntil+150,this.time+680-this.stage*35);if(!this.attack)this.planAttack('parry',at);else{this.attack.kind='parry';this.attack.started=this.time;this.attack.at=at;}this.emit('parry','主管格擋！準備反擊',{safe:this.attack.safe});}this.emit('blocked','主管擋下攻擊，向箭頭閃開！',hitMeta);return true;}
 if(guarded&&strike==='arm'){this.guardUntil=0;this.nextGuard=this.time+1900;this.guardBreaks++;if(this.attack)this.attack.at+=180;}
 const damage=heavy?((heavy==='chair'?48:heavy==='laptop'?40:32)+(counter?12:0)):counter?20:move.damage+Math.min(4,Math.floor(this.combo/4));this.enemy=Math.max(0,this.enemy-damage);this.combo++;this.hits++;this.best=Math.max(this.best,this.combo);this.score+=damage*(counter?20:10);this.counterUntil=0;this.staggerUntil=this.time+180;this.lastStrike.outcome='hit';
 const type=heavy?'heavy':guarded&&strike==='arm'?'guardBreak':counter?'counter':'hit';const label=heavy?'重擊命中！':counter?'漂亮反擊！':guarded&&strike==='arm'?'敲開防禦！':strike==='slap'?`第 ${slapIndex} 巴掌！`:`${move.label}命中！`;this.emit(type,label,{...hitMeta,damage});
 if(this.combo>0&&this.combo%4===0)this.triggerEnemyEvade(100);
 if(heavy&&roster[this.stage].boss){this.fallVariant=this.fallCount++%fallSequences.length;this.downAt=this.time;this.downUntil=this.time+fallSequences[this.fallVariant].total;this.attack=null;this.guardUntil=0;this.enemyEvadeUntil=0;this.nextAttack=this.downUntil+900;this.emit('knockdown',fallSequences[this.fallVariant].name+'！');}
 if(this.enemy===0){if(roster[this.stage].solo&&this.downAt<0){this.fallVariant=this.fallCount++%fallSequences.length;this.downAt=this.time;this.downUntil=this.time+fallSequences[this.fallVariant].total;this.emit('knockdown','倒地');}this.status='won';this.attack=null;this.emit('win','這一回合完成。');}return true;}
 dodge(dir){if(this.status!=='playing'||!directions.includes(dir)||this.time<this.dodgeUntil||this.stamina<14)return false;this.slapSequence=null;this.stamina-=14;this.dodgeDir=dir;this.dodgeAt=this.time;this.dodgeUntil=this.time+460;this.emit('dodge');return true;}
 tick(ms){if(this.status==='won'&&this.time<this.downUntil){this.time+=Math.max(0,Math.min(ms,80));return;}if(this.status!=='playing')return;ms=Math.max(0,Math.min(ms,80));this.time+=ms;this.stamina=Math.min(100,this.stamina+ms*.022);
 if(this.time<this.downUntil)return;
 if(this.slapSequence&&this.time>=this.slapSequence.next){const seq=this.slapSequence;if(this.punch(false,'slap',true)){seq.remaining--;seq.next=this.time+210;if(!seq.remaining)this.slapSequence=null;}else this.slapSequence=null;}
 if(this.hard){this.tickHard();return;}
 if(this.attack&&this.time>=this.attack.at){const parry=this.attack.kind==='parry',safe=this.dodgeDir===this.attack.safe&&this.time<=this.dodgeUntil;if(safe){this.counterUntil=this.time+800;this.dodges++;this.score+=150;this.emit('evade',parry?'閃過格擋反擊！現在出拳':'閃得漂亮！現在反擊');}else if(!this.practice){const damage=(roster[this.stage].boss?15:11)+(parry?3:0);this.hp=Math.max(0,this.hp-damage);this.damageTaken+=damage;this.combo=0;this.emit('hurt',parry?'主管格擋後反擊命中！':'被命中，留意方向預警');if(!this.hp){this.status='lost';this.emit('lose','先休息，再把界線找回來。');}}else this.emit('miss','練習模式：請跟著箭頭閃避');this.attack=null;this.nextAttack=this.time+roster[this.stage].pace;this.guardAt=this.time;this.guardUntil=0;}
 if(this.status==='playing'&&!this.attack&&this.time>=this.nextGuard&&this.time>=this.guardUntil&&this.time>=this.staggerUntil){this.guardAt=this.time;this.guardUntil=this.time+520+this.stage*55;this.nextGuard=this.time+3100-this.stage*170;this.guardCount++;this.emit('guard','主管抬手防禦');this.planAttack('guardCounter',this.guardUntil+(this.practice?700:540-this.stage*35));}
 if(this.status==='playing'&&!this.attack&&this.time>=this.nextAttack){this.planAttack('basic',this.time+(this.practice?1050:850-this.stage*55));}
 }
 next(){if(this.status!=='won'||this.stage>=5||roster[this.stage].solo)return false;const score=this.score,best=this.best;this.reset(this.stage+1,this.practice);this.score=score;this.best=best;this.start();return true;}
}
const corridorRoles=[
 {name:'藍衣主管',sprite:16},
 {name:'打掃阿姨',sprite:3},
 {name:'警衛',sprite:4},
 {name:'查帳人員',sprite:5},
 {name:'老闆的親屬',sprite:6},
 {name:'衛生署官員',sprite:7},
 {name:'走道野狗',sprite:8,animal:true},
 {name:'主管養的狗',sprite:9,animal:true},
 {name:'人資專員',sprite:10},
 {name:'資訊外包工程師',sprite:11},
 {name:'總務組長',sprite:12},
 {name:'資深男主管',sprite:13,age:66},
 {name:'資深女主管',sprite:14,age:64},
 {name:'休閒男老闆',sprite:15,age:43}
];
class CorridorRush {
 constructor(){this.reset();}
 reset(){Object.assign(this,{status:'ready',phase:'ready',time:0,defeated:0,target:100,waveIndex:0,groupSize:0,waveAt:0,clearAt:-1000,blastAt:-1000,lastPunch:-1000,lastAnimalAction:false,lastClearCount:0,chainCount:0,dodgeDir:'',dodgeUntil:0,feedback:'',feedbackUntil:0,events:[],score:0});}
 emit(type,text){this.events.push({type,text,at:this.time});if(text){this.feedback=text;this.feedbackUntil=this.time+950;}}
 start(){if(this.status!=='ready')return false;this.status='playing';this.spawnWave();return true;}
 spawnWave(){if(this.status!=='playing')return;this.phase=this.defeated>=97?'final':'approach';this.groupSize=this.phase==='final'?3:this.waveIndex%2===0?2:3;this.waveAt=this.time;this.waveIndex++;this.emit('wave',this.phase==='final'?'最後三人接近':`${this.groupSize} 名對手接近`);}
 get role(){return corridorRoles[Math.max(0,this.waveIndex-1)%corridorRoles.length];}
 get approach(){return this.phase==='approach'||this.phase==='final'?Math.min(1,Math.max(0,(this.time-this.waveAt)/(this.role.animal?400:520))):this.phase==='clearing'?1:0;}
 clearWave(animal=false){const chain=4+(this.waveIndex%2===0?1:0),count=Math.min(97-this.defeated,this.groupSize+chain);this.defeated+=count;this.lastClearCount=count;this.chainCount=count-this.groupSize;this.score+=count*50;this.phase='clearing';this.clearAt=this.time;this.lastAnimalAction=animal;this.emit(animal?'clearAnimal':'clearWave',`${animal?'狗狗跑開':'擊退'} +${count}　${this.defeated} / 100`);return true;}
 punch(){if(this.status!=='playing'||!['approach','final'].includes(this.phase)||this.time-this.lastPunch<150)return false;if(this.approach<.44){this.emit('early',this.role.animal?'等狗靠近再揮手':'等對手靠近再出拳');return false;}this.lastPunch=this.time;if(this.phase==='final'){this.lastAnimalAction=false;this.defeated=100;this.lastClearCount=3;this.chainCount=0;this.score+=450;this.phase='blast';this.blastAt=this.time;this.emit('blast','通道打開');return true;}return this.clearWave(!!this.role.animal);}
 dodge(dir){if(this.status!=='playing'||!directions.includes(dir)||this.time<this.dodgeUntil)return false;this.dodgeDir=dir;this.dodgeUntil=this.time+340;this.emit('dodge');if(this.role.animal&&this.phase==='approach'&&this.approach>=.44)this.clearWave(true);return true;}
 pause(){if(this.status==='playing')this.status='paused';else if(this.status==='paused')this.status='playing';}
 tick(ms){if(this.status!=='playing')return;this.time+=Math.max(0,Math.min(ms,80));if(this.phase==='clearing'&&this.time-this.clearAt>=220)this.spawnWave();if(this.phase==='blast'&&this.time-this.blastAt>=2300){this.phase='done';this.status='cleared';this.emit('clear','走道打通了，前面是工具倫主管。');}}
}
const api={roster,directions,evadeChances,enemyDodgeFrame,strikes,autoStrikes,heavyMoves,pickHeavyMove,Gesture,Fight,CorridorRush,corridorRoles,fallSequences,fallFrame};if(typeof module!=='undefined')module.exports=api;root.OfficeBoxing=api;
})(typeof window!=='undefined'?window:globalThis);

