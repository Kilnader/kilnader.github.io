موقع Kilnader Games (نسخة Firebase)
====================================

اللي في الموقع: تسجيل دخول بجوجل، لوحة مطوّر (إضافة وتعديل وحذف الألعاب) لحساب
e4462767@gmail.com بس، صفحة مستقلة لكل لعبة (تفاصيل + لقطات شاشة + تريلر)،
وتعليقات لكل لعبة. اللغتين EN / AR.

خطوات الإعداد (مرة واحدة)
--------------------------
1) إعدادات Firebase:
   - افتح console.firebase.google.com واختار مشروعك.
   - الترس (Project settings) ثم General ثم Your apps.
   - لو مفيش Web app دوس أيقونة </> وسجّل واحد (اسمه أي حاجة، من غير Hosting).
   - هتلاقي كود فيه firebaseConfig. انسخ القيم: apiKey و authDomain و projectId و appId.
   - افتح الملف assets/js/config.js وحط القيم مكان PASTE_...
   (القيم دي مش سرية. الحماية الحقيقية من قواعد Firestore في الخطوة 3.)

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
