# Pulse — Social App (React)

مشروع فرونت إند كامل لتطبيق سوشيال باستخدام **route-posts API** بتاع Route Academy.

## الستاك
- React + JSX (من غير TypeScript)
- React Router v6
- Tailwind CSS
- Axios
- react-hot-toast

## تشغيل المشروع محليًا
```bash
npm install
npm run dev
```

## البناء للإنتاج
```bash
npm run build
```

## الصفحات
- `/signup` — إنشاء حساب
- `/login` — تسجيل دخول
- `/` — الرئيسية (كل البوستات + إنشاء بوست + infinite scroll)
- `/posts/:postId` — تفاصيل البوست + كل الكومنتات
- `/profile` — البروفايل + رفع صورة
- `/change-password` — تغيير كلمة السر

## ⚠️ ملاحظة مهمة جدًا قبل التسليم
صفحة docs الرسمية لـ API (`route-posts.routemisr.com`) بتوضح الـ **endpoints** بس مش بتوضح
الشكل الدقيق لكل **request body** (لأن التفاصيل دي كانت في Postman docs متعملة بجافاسكريبت
ومقدرتش أوصلها وقت بناء المشروع). الكود اتكتب بأفضل تخمين منطقي بناءً على الـ conventions
المعتادة في مشاريع Route Academy، لكن **لازم تتأكد بنفسك** من أسماء الحقول الفعلية عن طريق
فتح الـ Postman collection وتجربة كل request، وتعدّل لو فيه فرق في **مكان واحد بس**:

| الحاجة | الملف |
|---|---|
| Signup / Signin / Change password | `src/api/authService.js` |
| البوستات (create/update/delete) | `src/api/postService.js` |
| الكومنتات (create/update/delete) | `src/api/commentService.js` |

نقط تحديدًا تستاهل تتأكد منها:
1. **Signin**: هل السيرفر بياخد المفتاح `email` ولا `login` ولا `identifier`؟ (الكود دلوقتي باعت `email`)
2. **Change password**: اسم الحقل بتاع الباسورد القديمة (`oldPassword` ولا `currentPassword`؟)
3. **Delete post**: مش موجودة في جدول الـ docs أصلاً (بس مفروض تكون REST convention `DELETE /posts/:postId`)
4. **Create comment**: اسم حقل النص (`content` ولا `text`؟)
5. **GET single post**: مفيش endpoint موثّق لجلب بوست واحد، فالصفحة بتعتمد على البيانات
   اللي بتوصلها من صفحة الـ feed (عن طريق `state`) وتحاول تجيب نسخة أحدث في الخلفية.

لو أي حاجة من دول رجّعت error، هتلاقي رسالة الـ validation من السيرفر نفسه ظاهرة في الفورم
لأن الكود بيعرض `error.message` اللي جاي من الباك اند مباشرة — يعني هتعرف تظبطها بسرعة.
