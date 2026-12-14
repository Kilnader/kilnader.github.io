export const GENRES = ["action","adventure","puzzle","horror","platformer","racing","shooter","simulation","strategy","rpg","sports","other"];
const GL = {
  en: ["Action","Adventure","Puzzle","Horror","Platformer","Racing","Shooter","Simulation","Strategy","RPG","Sports","Other"],
  ar: ["أكشن","مغامرة","ألغاز","رعب","منصات","سباق","تصويب","محاكاة","استراتيجية","لعب أدوار","رياضة","أخرى"]
};
export const PLATS = ["Windows","Android","Web","macOS","Linux","iOS"];

export const T = {
en: {
 nGames:"Games",nAbout:"About",nLinks:"Links",other:"AR",signIn:"Sign in with Google",signOut:"Sign out",admin:"Admin",
 tag:"Indie games that are unique, fun and sometimes weird. Made one strange idea at a time.",play:"Play the games",yt:"Watch on YouTube",
 hGames:"Games",hAbout:"About Kilnader",
 a1:"KILNADER is an independent game development project focused on creating unique, creative, and sometimes WEIRD.",
 a2:"I develop games independently, experimenting with different ideas, mechanics, and styles to bring interesting experiences to life.",
 f1:"Engine",f1v:"Godot 4",f2:"Developer",f2v:"Independent Game Developer",f3:"Content",f3v:"Game Development, Devlogs & Experiments",
 thanks:"Thanks for playing! 💜",cp:"New games and devlogs land on itch.io and YouTube first.",itch:"Open itch.io page",ytc:"YouTube channel",
 loading:"Loading games...",soon:"New games are on the way.",noneAdmin:"No games yet. Add your first one.",
 cfg:"Setup needed: add your Firebase settings in assets/js/config.js.",loadErr:"Could not load the games. Please try again later.",
 details:"View details",addGame:"+ Add game",edit:"Edit",del:"Delete",sure:"Sure? Click again",
 eAdd:"Add a game",eEdit:"Edit game",name:"Game name",sEn:"Short description (English)",sAr:"Short description (Arabic)",
 lEn:"Full description (English)",lAr:"Full description (Arabic)",genre:"Genre",pick:"Choose a genre",plats:"Platforms",
 link:"itch.io link (optional)",trailer:"YouTube trailer link (optional)",cover:"Cover image",shots:"Screenshots (up to 8)",rm:"Remove",
 save:"Save",saving:"Saving...",cancel:"Cancel",eName:"Enter the game name.",eUrl:"The itch.io link must start with https://",dl:"Download",dlLink:"Direct download link (for big files, e.g. a GitHub Release). Overrides the uploaded file.",eDl:"The download link must start with https://",dling:"Downloading...",dlErr:"Download failed: ",gfile:"Game file (players download it directly)",gfHint:"Optional. A .zip works best. Max 100 MB. The Download button shows only when a file is attached.",gfCur:"Current file: ",gfRm:"Remove file",gfUndo:"Keep file",gfGone:"The file will be removed when you save.",eGfBig:"The file is too big (max 100 MB).",upl:"Uploading file... ",
 eTrailer:"Enter a valid YouTube link or leave it empty.",eSave:"Could not save: ",nTitle:"Notifications",nEmpty:"No notifications yet",nEmptySub:"Likes, replies and hearts on your comments will show up here.",nMarkAll:"Mark all as read",nLike:"liked your comment",nReply:"replied to your comment",nHeart:"gave your comment a heart",eImg:"Could not read that image.",eMax:"You can add up to 8 screenshots.",
 back:"← All games",playItch:"Play on itch.io",hTrailer:"Trailer",hShots:"Screenshots",hAboutG:"About this game",hComments:"Comments",
 needSignIn:"Sign in with Google to leave a comment.",write:"Write a comment...",post:"Post",posting:"Posting...",
 noComments:"No comments yet. Be the first!",like:"Like",reply:"Reply",replyPh:"Write a reply...",cCancel:"Cancel",needAct:"Sign in with Google first.",lovedBy:"Loved by Kilnader",heart:"Heart",unheart:"Remove heart",eSave:"Could not save: ",eComment:"Could not post the comment: ",eNoName:"Your Google account has no display name.",
 notFound:"Game not found.",eAuth:"Sign-in failed: ",eDomain:"This domain is not authorized in Firebase Authentication.",close:"Close",
 delOk:"Deleted.",nNav:"News",hNews:"News & updates",eyebrow:"Indie game developer",nwAdd:"+ New post",nwEdit:"Edit post",nwType:"Type",nwHead:"Title",nwGame:"Link a game (readers can open / download it)",nwImg:"Image (optional)",nwUpdate:"Update",nwSoon:"Coming soon",nwNew:"New release",nwNews:"Announcement",nwMore:"Show more",nwNone:"No posts yet. Write your first one.",nwErr:"Could not load the news. Publish the new firestore.rules.",nwGet:"Download the game",nwNeed:"Add a title and some text (English or Arabic).",hRate:"Rate this game",noRate:"No ratings yet",rating:"rating",ratings:"ratings",rateHint:"Tap a star to rate",rateIn:"Sign in with Google to rate this game.",rateGo:"Post rating",rateUpd:"Update rating",rateOk:"Thanks for rating! ⭐",dlDone:"Download started ✓",r1:"Poor",r2:"Fair",r3:"Good",r4:"Great",r5:"Amazing!",share:"Share",copyLink:"Copy link",copied:"Link copied ✓",ytH:"Latest videos",ytAll:"All videos on YouTube",a3:"Thanks for playing! 💜",sizeTxt:"File size (shown next to Download), e.g. 1.2 GB",devB:"Developer",edited:"(edited)"
},
ar: {
 nGames:"الألعاب",nAbout:"عني",nLinks:"روابط",other:"EN",signIn:"تسجيل الدخول بجوجل",signOut:"خروج",admin:"مطوّر",
 tag:"ألعاب مستقلة مميزة وممتعة وغريبة أحيانًا. تُصنع بفكرة جنونية تلو الأخرى.",play:"العب الآن",yt:"شاهد على يوتيوب",
 hGames:"الألعاب",hAbout:"عن Kilnader",
 a1:"KILNADER هو مشروع تطوير ألعاب مستقل يركّز على صناعة تجارب مميزة وإبداعية وغريبة أحيانًا.",
 a2:"أطوّر الألعاب بشكل مستقل، وأجرّب أفكارًا وميكانيكيات وأساليب مختلفة عشان أطلّع تجارب لعب ممتعة.",
 f1:"المحرك",f1v:"جودوت 4",f2:"المطوّر",f2v:"مطوّر ألعاب مستقل",f3:"المحتوى",f3v:"تطوير الألعاب، يوميات التطوير (Devlogs) والتجارب",
 thanks:"شكرًا لأنك لعبت! 💜",cp:"الألعاب والفيديوهات الجديدة تنزل على itch.io ويوتيوب أولًا.",itch:"افتح صفحة itch.io",ytc:"قناة يوتيوب",
 loading:"جارٍ تحميل الألعاب...",soon:"ألعاب جديدة قادمة قريبًا.",noneAdmin:"لا توجد ألعاب بعد. أضف أول لعبة.",
 cfg:"مطلوب إعداد: ضع إعدادات Firebase في الملف assets/js/config.js.",loadErr:"تعذّر تحميل الألعاب. حاول مرة أخرى لاحقًا.",
 details:"عرض التفاصيل",addGame:"+ إضافة لعبة",edit:"تعديل",del:"حذف",sure:"متأكد؟ اضغط تاني",
 eAdd:"إضافة لعبة",eEdit:"تعديل اللعبة",name:"اسم اللعبة",sEn:"وصف قصير (إنجليزي)",sAr:"وصف قصير (عربي)",
 lEn:"الوصف الكامل (إنجليزي)",lAr:"الوصف الكامل (عربي)",genre:"النوع",pick:"اختر النوع",plats:"المنصات",
 link:"رابط itch.io (اختياري)",trailer:"رابط الإعلان على يوتيوب (اختياري)",cover:"صورة الغلاف",shots:"لقطات الشاشة (حتى 8)",rm:"حذف",
 save:"حفظ",saving:"جارٍ الحفظ...",cancel:"إلغاء",eName:"اكتب اسم اللعبة.",eUrl:"رابط itch.io لازم يبدأ بـ https://",dl:"تحميل اللعبة",dlLink:"رابط تحميل مباشر (للملفات الكبيرة، مثل GitHub Release). له أولوية على الملف المرفوع.",eDl:"رابط التحميل لازم يبدأ بـ https://",dling:"جارٍ التحميل...",dlErr:"فشل التحميل: ",gfile:"ملف اللعبة (اللاعبون يحمّلونه مباشرة)",gfHint:"اختياري. الأفضل ملف zip. الحد الأقصى 100 ميجا. زرار التحميل لا يظهر إلا لما تضيف ملفًا.",gfCur:"الملف الحالي: ",gfRm:"حذف الملف",gfUndo:"إبقاء الملف",gfGone:"سيُحذف الملف عند الحفظ.",eGfBig:"الملف كبير جدًا (الحد الأقصى 100 ميجا).",upl:"جارٍ رفع الملف... ",
 eTrailer:"اكتب رابط يوتيوب صحيح أو اتركه فارغًا.",eSave:"تعذّر الحفظ: ",nTitle:"الإشعارات",nEmpty:"لا توجد إشعارات بعد",nEmptySub:"الإعجابات والردود والقلوب على تعليقاتك ستظهر هنا.",nMarkAll:"تحديد الكل كمقروء",nLike:"أعجب بتعليقك",nReply:"ردّ على تعليقك",nHeart:"وضع قلبًا على تعليقك",eImg:"تعذّرت قراءة الصورة.",eMax:"يمكنك إضافة 8 لقطات شاشة كحد أقصى.",
 back:"→ كل الألعاب",playItch:"العب على itch.io",hTrailer:"الإعلان",hShots:"لقطات الشاشة",hAboutG:"عن اللعبة",hComments:"التعليقات",
 needSignIn:"سجّل الدخول بجوجل لتكتب تعليقًا.",write:"اكتب تعليقًا...",post:"نشر",posting:"جارٍ النشر...",
 noComments:"لا توجد تعليقات بعد. كن أول من يعلّق!",like:"إعجاب",reply:"رد",replyPh:"اكتب ردًا...",cCancel:"إلغاء",needAct:"سجّل الدخول بجوجل أولًا.",lovedBy:"أعجب Kilnader",heart:"قلب",unheart:"شيل القلب",eSave:"تعذّر الحفظ: ",eComment:"تعذّر نشر التعليق: ",eNoName:"حساب جوجل بتاعك ملوش اسم معروض.",
 notFound:"اللعبة غير موجودة.",eAuth:"فشل تسجيل الدخول: ",eDomain:"هذا الدومين غير مصرّح به في Firebase Authentication.",close:"إغلاق",
 delOk:"تم الحذف.",nNav:"الأخبار",hNews:"الأخبار والتحديثات",eyebrow:"مطوّر ألعاب مستقل",nwAdd:"+ بوست جديد",nwEdit:"تعديل البوست",nwType:"النوع",nwHead:"العنوان",nwGame:"اربط لعبة (القارئ يفتحها أو يحمّلها)",nwImg:"صورة (اختياري)",nwUpdate:"تحديث",nwSoon:"قريبًا",nwNew:"لعبة جديدة",nwNews:"إعلان",nwMore:"عرض المزيد",nwNone:"لا توجد بوستات بعد. اكتب أول واحد.",nwErr:"تعذّر تحميل الأخبار. انشر ملف firestore.rules الجديد.",nwGet:"حمّل اللعبة",nwNeed:"اكتب عنوانًا ونصًا (عربي أو إنجليزي).",hRate:"قيّم اللعبة",noRate:"لا توجد تقييمات بعد",rating:"تقييم",ratings:"تقييمات",rateHint:"اضغط على نجمة للتقييم",rateIn:"سجّل الدخول بجوجل لتقييم اللعبة.",rateGo:"نشر التقييم",rateUpd:"تحديث التقييم",rateOk:"شكرًا على تقييمك! ⭐",dlDone:"بدأ التحميل ✓",r1:"سيئة",r2:"مقبولة",r3:"جيدة",r4:"ممتازة",r5:"رائعة!",share:"شارك",copyLink:"انسخ الرابط",copied:"تم نسخ الرابط ✓",ytH:"أحدث الفيديوهات",ytAll:"كل الفيديوهات على يوتيوب",a3:"شكرًا للعب! 💜",sizeTxt:"حجم الملف (يظهر جنب زرار التحميل)، مثال 1.2 GB",devB:"المطوّر",edited:"(معدّل)"
}};

let lang = "en";
const subs = [];
export const t = (k) => (T[lang][k] ?? T.en[k] ?? k);
export const getLang = () => lang;
export const genreLabel = (g) => { const i = GENRES.indexOf(g); return i < 0 ? "" : GL[lang][i]; };
export const genreOptions = () => GENRES.map((g, i) => [g, GL[lang][i]]);
export function onLang(f) { subs.push(f); }
export function initLang() {
  let s = null;
  try { s = localStorage.getItem("kg-lang"); } catch (e) {}
  lang = (s === "ar" || s === "en") ? s : ((navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en");
}
export function applyLang() {
  const d = document.documentElement;
  d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i]").forEach((e) => { e.textContent = t(e.dataset.i); });
  document.querySelectorAll("[data-iph]").forEach((e) => { e.placeholder = t(e.dataset.iph); });
  subs.forEach((f) => f());
}
export function setLang(l) { lang = l; try { localStorage.setItem("kg-lang", l); } catch (e) {} applyLang(); }
