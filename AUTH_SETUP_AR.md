# إعداد المصادقة لموقع أذكاري

## الإعداد المعتمد
- التصفح واستخدام الأذكار والقرآن متاحان دون حساب.
- التسجيل بالبريد الإلكتروني اختياري.
- الدخول بالبريد وكلمة المرور أو Google.
- صلاحية المدير تُمنح من قاعدة البيانات فقط، ولا يختارها المستخدم عند التسجيل.

## 1. إنشاء مشروع Supabase
1. أنشئ مشروعاً في Supabase.
2. من Project Settings > API انسخ Project URL و anon/publishable key.
3. أضفهما في Vercel ضمن Project > Settings > Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. أضف القيم نفسها إلى `.env.local` محلياً. لا ترفع هذا الملف إلى Git.

## 2. إعداد قاعدة البيانات
1. افتح SQL Editor في Supabase.
2. نفّذ محتوى `supabase/migrations/001_profiles.sql`.
3. تأكد من تفعيل RLS على جدول profiles.
4. لا تنشئ سياسة تسمح للمستخدم بتعديل عمود role.

## 3. إعداد البريد
من Authentication > URL Configuration:
- أضف رابط الموقع المنشور إلى Site URL.
- أضف رابط الموقع المحلي ورابط Vercel إلى Redirect URLs.
- اضبط مزود البريد ورسائل تأكيد البريد حسب سياسة الموقع.

## 4. إعداد Google
1. أنشئ OAuth Client من Google Cloud Console.
2. فعّل Google provider من Supabase Authentication > Providers.
3. أدخل Client ID و Client Secret في إعدادات Supabase فقط.
4. أضف عنوان Callback الذي يعرضه Supabase إلى Authorized redirect URIs في Google Cloud.
5. أضف نطاق الموقع المنشور إلى قائمة النطاقات المصرح بها.
6. لا تضع Google Client Secret في Git أو في متغير يبدأ بـ VITE_.

## 5. منح صلاحية المدير
بعد تسجيل دخول المدير مرة واحدة، نفّذ من SQL Editor بصلاحية مالك قاعدة البيانات:
```sql
update public.profiles
set role = 'admin'
where email = 'ADMIN_EMAIL';
```
استبدل القيمة ببريد المدير الفعلي. لا تمنح صلاحية المدير بناءً على بريد يرسله المتصفح أو قيمة localStorage.

## 6. التحقق قبل النشر
- جرّب التصفح دون تسجيل دخول.
- جرّب إنشاء حساب وتأكيد البريد وتسجيل الدخول والخروج.
- جرّب Google OAuth على نطاق Vercel والنطاق النهائي.
- أنشئ حساباً عادياً وتأكد أنه لا يستطيع قراءة ملفات الآخرين أو تغيير role.
- تحقق من أن الحساب العادي لا يرى علامة المدير.
- لا تنشر أي Service Role Key أو Google Client Secret أو كلمة مرور.
- فعّل MFA لحسابات إدارة Supabase، واستخدم حساباً إدارياً منفصلاً عن الحساب اليومي.

## ملاحظات مهمة
- مفاتيح anon/publishable مصممة للاستخدام في المتصفح، لكن أمان البيانات يعتمد على RLS.
- مفتاح service_role يتجاوز RLS ويجب أن يبقى سرياً على الخادم فقط.
- واجهة المصادقة الحالية هي أساس تسجيل الدخول وعرض دور المدير؛ وظائف لوحة الإدارة الفعلية (إدارة المحتوى والمستخدمين والإحصاءات) تُضاف لاحقاً خلف تحقق صلاحيات خادمي/سياسات RLS مناسبة.
- لا تُخزّن كلمات المرور أو رموز الجلسات يدوياً في localStorage؛ تتولى مكتبة Supabase إدارة جلسة المصادقة.
