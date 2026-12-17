"""Train the offline intent classifier on short Egyptian Arabic and English phrases."""
import re,json,random,collections
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.metrics import accuracy_score
def norm(s):
 return ' '.join(re.sub('[^a-z0-9ء-ي ]',' ',re.sub('[إأآ]','ا',s.lower().replace('ة','ه').replace('ى','ي').replace('ـ',''))).split())
examples={}
def add(c,s): examples.setdefault(c,[]).extend(s.split('|'))
add('F','امشي قدام|اتحرك لقدام|اطلع قدام|اتقدم|تقدم للامام|امام|للأمام|قدام|امشي مستقيم|روح على طول|امشي للامام|كمل قدام|تحرك إلى الأمام|go forward|move ahead|forward|امشي خطوه')
add('B','ارجع لورا|ارجع للخلف|خد خطوة ورا|وراء|ورا|ارجع خطوة|ارجع|للخلف|تحرك للخلف|امشي للخلف|اعكس اتجاهك|ارجع ورا|go back|backward|reverse')
add('L','لف شمال|روح شمال|شمال|يسار|استدير لليسار|خد شمالك|اتجه يسارا|لف يسار|على الشمال|turn left|left')
add('R','لف يمين|اتجه يمين|روح يمين|يمين|استدير لليمين|خد يمينك|اتجه يمينا|على اليمين|turn right|right')
add('S','توقف|قف|اقف|اثبت مكانك|استنى|متتحركش|وقف الحركة|بطل مشي|وقف مكانك|ستوب|stop moving|stop|فرامل|خلاص كفاية')
for code,names in [('A',['النور','الضوء','اللمبة','الانوار','نور الصالة','نور الريسبشن','لمبة الصالة','إضاءة الصالة','الاضاءة','نور البيت','نور الاوضة']),('C',['المروحة','المروحه','مروحه الصالة','التهوية','المراوح','الهوا']),('D',['نور المكتب','المكتب','مصباح المكتب','لمبه المكتب','ضوء المكتب','الاباجورة','اضاءة المكتب'])]:
 for v in ['شغل','افتح','ولع','فعل','دور','انر','نور']:
  for n in names:add(code,v+' '+n)
 for v in ['طفي','اطفي','اغلق','اقفل','افصل','اغلق لي','اوقف','وقف','اطفئ','قفل']:
  for n in names:add(code.lower(),v+' '+n)
 for en in [{'A':'light','C':'fan','D':'desk light'}[code]]:
  add(code,'turn on the '+en+'|switch on '+en+'|'+en+' on')
  add(code.lower(),'turn off the '+en+'|switch off '+en+'|'+en+' off')
add('A','الدنيا ضلمه|مش شايف حاجه|عايز نور|نور الصاله|نور البيت')
add('C','حران|الجو حر|حاسس ان الجو حر|عايز هوا|الجو مكتوم')
add('D','عايز اذاكر|وقت المذاكرة|نور المكتب')
add('off','اطفي كل حاجة|تصبح على خير|وضع النوم|اقفل كل الأجهزة|طفي البيت كله|كل حاجة اوف|good night|all off')
add('status','ايه شغال|حاله البيت|ايه اللي شغال دلوقتي|ايه الاخبار في البيت|هل النور شغال|هل المروحه شغاله|المكتب منور|حاله الاجهزه|النور شغال ولا لا|وضع البيت|device status|what is on')
add('hello','ازيك|اهلا وسهلا|يا هلا|مرحبا|السلام عليكم|صباح الخير|مساء الخير|عامل ايه|هاي|الو|ازيك يا نبض|hello|hi|شكرا|تسلم')
add('about','اسمك ايه|انت مين|بتعمل ايه|تقدر تعمل ايه|انت روبوت|تعرف ايه|ممكن تساعدني|ازاي اشتغل|عرفني بنفسك|who are you|help')
add('time','الساعة كام|كام الساعه|الوقت كام دلوقتي|what time is it|الوقت')
add('date','التاريخ كام|انهارده ايه|النهاردة يوم ايه|تاريخ اليوم|today date|اي يوم النهارده')
add('speed','سرعتك كام|انت بتتحرك|سرعه العجل|كام لفه|سرعة الموتور|ايه سرعتك|speed')
add('power','كام فولت|حاله البطاريه|البطاريه كام|الجهد كام|فولت البطاريه|battery voltage')
add('fault','فيه مشكله|راجع التوصيلات|ليه مش شغال|فيه اخطاء|في قفلة|ليه مش بتتحرك|فحص الدائره|اختبر الدائره|check wiring')
add('how','اشرحلي التوصيل|بتتحرك ازاي|ازاي الروبوت بيشتغل|مكونات الروبوت|اشرح الدائره|اشرح الكود|how do you work')
add('other','ممكن|لو سمحت|دلوقتي|نبض|روبوت|ما هي|انا|ايه|كم|ازاي|عايز اعرف|شكرا جدا ليك|اشرح|تمام|الصوت|مشروع|اروح فين|كود الاردوينو|الطقس عامل ايه|عاصمة مصر ايه|مصر|اي اخبار العالم|اللغة العربية|بحبك|open|close|chat|how|tell me|the|what|شغل|اقفل|اطفي|البيت|زياده|امتي|كلام|غير')
rows=[]
random.seed(11)
for k,ls in examples.items():
 for x in set(sorted(ls)):
  for pre in ['','يا نبض ','ممكن ','من فضلك ','لو سمحت ','عايزك ']:
   rows.append((norm(pre+x+random.choice(['','','',' دلوقتي',' يا نبض'])),k))
rows.sort()
X,Y=zip(*rows)
tf=TfidfVectorizer(analyzer='char_wb',ngram_range=(2,4),sublinear_tf=False)
M=tf.fit_transform(X)
svm=LinearSVC(C=4,class_weight='balanced',random_state=0).fit(M,Y)
print(M.shape,accuracy_score(Y,svm.predict(M)))
v={word:[round(tf.idf_[j],4),*[round(c,4) for c in svm.coef_[:,j]]] for word,j in tf.vocabulary_.items()}
open('dist/intent.js','w').write('export const language='+json.dumps([list(svm.classes_),svm.intercept_.tolist(),v],ensure_ascii=False,separators=(',',':'))+';')

