موقع Kilnader (نسخة Firebase)
====================================

اللي في الموقع: تسجيل دخول بجوجل، لوحة مطوّر (إضافة وتعديل وحذف الألعاب) لحساب
e4462767@gmail.com بس، صفحة مستقلة لكل لعبة (تفاصيل + لقطات شاشة + تريلر)،
وتعليقات لكل لعبة. اللغتين EN / AR.

خطوات الإعداد (مرة واحدة)
--------------------------
1) إعدادات Firebase: تمت (مشروع kilnadersite). القيم موجودة في assets/js/config.js.

   مهم: ما تستخدمش import من "firebase/app" في الموقع ده، لأنه موقع ثابت على GitHub
   من غير npm/bundler. الموقع بيحمّل Firebase من gstatic.com في assets/js/firebase.js.

   فعّل تسجيل الدخول بجوجل:
   - Build ثم Authentication ثم Get started ثم Sign-in method ثم Google ثم Enable ثم Save.

2) أنشئ قاعدة البيانات:
   - من Build ثم Firestore Database ثم Create database.
   - اختار أقرب منطقة، وابدأ بـ Production mode.

3) قواعد الأمان (مهم جدا):
   - Firestore Database ثم تبويب Rules.
   - امسح كل اللي فيه، وانسخ محتوى الملف firestore.rules كله والصقه، ودوس Publish.
   - القواعد دي هي اللي بتخلي حسابك بس يقدر يضيف ويعدّل ويحذف الألعاب.
     أي حد تاني يقدر يقرأ ويكتب تعليقات (بحسابه) ويحذف تعليقاته هو بس.

4) تأكد من الدومين:
   - Authentication ثم Settings ثم Authorized domains.
   - لازم يكون فيها kilnader.github.io

5) ارفع الملفات على GitHub:
   - في الريبو kilnader.github.io احذف الملف القديم games.js (مش مستخدم).
   - Add file ثم Upload files، واسحب كل محتوى الفولدر ده (بما فيه فولدر assets) ثم Commit changes.
   - استنى دقيقة أو اتنين، وافتح https://kilnader.github.io

6) جرّب:
   - دوس Sign in with Google بحساب e4462767@gmail.com.
   - المفروض يظهر جنب اسمك علامة Admin وزرار + Add game في قسم الألعاب.

ملاحظات
--------
- الصور (الغلاف ولقطات الشاشة) بتتصغّر تلقائيا وبتتخزن جوه Firestore، من غير Firebase Storage.
  كل لعبة: غلاف + حتى 8 لقطات. الخطة المجانية (Spark) كفاية للاستخدام العادي.
- الموقع ما بيشتغلش بفتح index.html من الجهاز مباشرة (ES modules). جرّبه من الرابط على GitHub.
- صفحات الألعاب بتتحمّل بالـ JavaScript. جوجل بيقدر يفهرسها، بس ممكن ياخد وقت أطول من الصفحة الرئيسية.


ملف اللعبة للتحميل المباشر
- من Edit للعبة اختار "Game file" من جهازك (zip أفضل، حد أقصى 100 ميجا) ثم Save.
- زرار Download بيظهر في صفحة اللعبة بس لما يكون فيه ملف مرفوع. رابط itch.io بقى اختياري.
- الملف بيتخزن في Firestore على أجزاء (من غير Storage). لازم تنشر firestore.rules بعد التحديث.

- للملفات الكبيرة (مئات الميجات): ارفعها كـ Release على GitHub وحط رابط التحميل المباشر في خانة "Direct download link" في Edit. الرابط له أولوية على الملف المرفوع.


تحديث: لازم تنشر firestore.rules الجديد (التقييمات + News)، وبعدين ارفع كل الملفات. البوستات من زرار "+ بوست جديد" في قسم News (للأدمن بس).
