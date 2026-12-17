import {language} from './intent.js';
export function classify(input){
 let q=input.toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ـً-ْ]/g,'').replace(/[^a-z0-9ء-ي ]/g,' ').trim().replace(/ +/g,' ');
 if(/^(?:(?:يا نبض|نبض|لو سمحت|ممكن) )*(?:وقف|توقف|قف|اقف|متتحركش|ما تتحركش|ستوب|stop|فرامل)(?: دلوقتي| حالا| يا نبض| مكانك| الحركه)*$/.test(q))return 'S';
 if(/صباح النور|مساء النور/.test(q))return 'hello';
 if(/(^| )(مش عايز|ممنوع|لا |بلاش|ماتشغلش|متشغلش|ما تشغلش|متطفيش|متفتحش|ما تتحركش|متتحركش|لازم مت|ما تمشيش|متروحش|متمشيش|don t|do not|never)/.test(q))return 'neg';
 const clauses=q.split(/ (?:وبعدين |وبعدها |بعدين |ثم |and |و *)(?=شغل|طفي|اقفل|اطفي|افتح|لف|امشي|اتحرك|ارجع|المروحه|مروحه|النور|نور|الضوء|اللمبه|الصاله|المكتب|turn|move|متشغلش|ما )/);
 if(clauses.length>1){
  if(/هل |شغال|منور|مطفي/.test(q))return 'status';
  let action='',codes=[];
  for(const clause of clauses){
   const m=clause.match(/^(?:(?:يا نبض|نبض|لو سمحت|ممكن) )*(?:(شغل|افتح|طفي|اطفي|اقفل) )?((?:المروحه|مروحه)|(?:(?:النور|نور|الضوء|اللمبه) )?(?:المكتب|الصاله)|النور)$/);
   if(!m)return 'multi';
   if(m[1])action=m[1];if(!action)return 'multi';
   let c=m[2].includes('مروحه')?'C':m[2].includes('مكتب')?'D':'A';
   if(codes.some(n=>n.toUpperCase()===c))return 'multi';
   codes.push(['شغل','افتح'].includes(action)?c:c.toLowerCase());
  }
  return codes.join('')
 }
 const [labels,b,v]=language,h=new Map(),scores=[...b];
 for(let word of q.split(' ')){
 word=' '+word+' ';
 for(let n=2;n<=4;n++)for(let i=0;i+n<=word.length;i++){
 let feat=word.slice(i,i+n);if(Object.hasOwn(v,feat))h.set(feat,(h.get(feat)||0)+v[feat][0])
 }}
 let norm=Math.hypot(...h.values());if(!norm)return 'other';
 for(let [feat,value] of h)for(let i=0;i<scores.length;i++)scores[i]+=v[feat][i+1]*value/norm;
 const order=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>b[0]-a[0]),[[score,c],[second]]=order;
 if(score<-.31||score-second<.28)return 'other';
 if('AaCcDd'.includes(c)&&/هل |شغال|منور|مطفي/.test(q))return 'status';
 if(/^[AaCcDd]$/.test(c)&&!/(النور|نور |ضوء|اضاءه|انوار|لمبه|مصباح|مكتب|اباجوره|مروح|مراوح|تهويه|الهوا|هوا|الجو حر|حران|مكتوم|ضلمه|مش شايف|اذاكر|مذاكره|light|fan|عايز نور)/.test(q))return 'other';
 const verbs={S:/قف|ثبت|استني|بطل مشي|ستوب|فرامل|كفايه|stop/,F:/قدام|امام|تقدم|امشي|مستقيم|علي طول|forward|ahead/,B:/رجع|وراء|ورا|خلف|اعكس|back|reverse/,L:/شمال|يسار|left/,R:/يمين|right/,off:/كل|تصبح|نوم|night|all off/};
 if(verbs[c]&&!verbs[c].test(q))return 'other';
 return c;
}
