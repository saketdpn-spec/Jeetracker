'use strict';
const KEY='jee-pcm-v1';
const blankWeek=()=>({from:'',to:'',hours:'',questions:'',accuracy:'',covered:'',well:'',weak:'',plan:'',formulas:false,log:false,pyq:false,mock:false});
const blank=()=>({v:1,onboarded:false,profile:{name:'',city:'',year:'2027',share:false,sent:'',batch:''},done:{},notes:{},stages:{},rev:{},touched:{},weeks:Array.from({length:24},blankWeek),mistakes:[]});
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
/* Keeps only known keys with the expected types. */
function clean(d){
  if(!isObj(d)||d.v!==1||!isObj(d.done)||!isObj(d.profile)||!Array.isArray(d.weeks)||!Array.isArray(d.mistakes))throw Error('Not a JEE PCM Tracker backup.');
  const o=blank(),fit=(t,s)=>{for(const k in t)if(isObj(s)&&typeof s[k]===typeof t[k])t[k]=s[k];return t};
  o.onboarded=true;fit(o.profile,d.profile);
  for(const k of ['done','notes','stages','rev','touched'])if(isObj(d[k]))o[k]=d[k];
  o.weeks=d.weeks.map(w=>fit(blankWeek(),w));while(o.weeks.length<24)o.weeks.push(blankWeek());
  o.mistakes=d.mistakes.filter(isObj).map(m=>fit({date:'',subject:'',chapter:'',source:'',wrong:'',fix:'',cat:'',solved:false},m));
  return o;
}
let state=blank(),canSave=true,loadError='';
function load(){
  let raw=null;
  try{raw=localStorage.getItem(KEY);if(raw){const d=JSON.parse(raw);state=clean(d);state.onboarded=!!d.onboarded}else state=blank();}
  catch(e){canSave=false;loadError='Saved data could not be read, so saving is paused to protect it.';}
}
function save(){
  if(!canSave)return false;
  try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){return false}
}
