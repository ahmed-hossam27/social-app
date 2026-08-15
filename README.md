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

## الفيتشرز

- Auth كامل (signup / login / change password) مع validation مطابق لقواعد السيرفر
- CRUD كامل للبوستات والكومنتات
- لايك، بوكمارك، ومشاركة (المشاركة بتعمل "إعادة نشر" حقيقية زي أي سوشيال أب)
- عرض "مين عمل لايك" على أي بوست
- رفع صورة بروفايل، وبينزل بوست تلقائي بيها (سلوك السيرفر نفسه)
- Infinite scroll مع الحفاظ على مكان السكرول لما ترجع من صفحة تفاصيل بوست
- ضغط الصور تلقائيًا قبل الرفع لسرعة أعلى

## شكل الـ API (متأكد منه فعليًا)

أسماء الحقول التالية اتأكدت من الـ response الحقيقي للسيرفر (مش تخمين):

| الحاجة          | التفاصيل                                                            |
| --------------- | ------------------------------------------------------------------- |
| صاحب البوست     | `post.user` (object فيه `name`, `username`, `photo`)                |
| صاحب الكومنت    | `comment.commentCreator` (نفس الشكل)                                |
| اللايكات        | `likes` array فيه الـ IDs، مش رقم جاهز                              |
| نص الكومنت      | `content`                                                           |
| تسجيل الدخول    | `email` + `password`                                                |
| Change password | `oldPassword` + `password` + `rePassword`                           |
| باسورد صحيح     | 8 حروف+، حرف كبير، حرف صغير، رقم، رمز خاص                           |
| المشاركة        | بتنشئ بوست جديد فيه `isShare: true` و `sharedPost` (نسخة من الأصلي) |

كل ده متمركز في 3 ملفات لو احتجت تعدّل حاجة يومًا:
`src/api/authService.js` / `src/api/postService.js` / `src/api/commentService.js`
