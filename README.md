# Pro-DB 🚀

حزمة قوية وسهلة الاستخدام لإدارة قواعد البيانات JSON في Node.js

A powerful and easy-to-use JSON database package for Node.js

## التثبيت / Installation

```bash
npm install @discordjs/pro-db
```

## الاستخدام الأساسي / Basic Usage

```javascript
const ProDB = require('pro-db');

// إنشاء قاعدة بيانات جديدة
const db = new ProDB('./mydata.json');

// تعيين البيانات
db.set('user.name', 'أحمد');
db.set('user.age', 25);
db.set('user.skills', ['JavaScript', 'Node.js', 'React']);

// الحصول على البيانات
console.log(db.get('user.name')); // أحمد
console.log(db.get('user')); // الكائن كاملاً

// التحقق من وجود مفتاح
console.log(db.has('user.name')); // true

// حذف بيانات
db.delete('user.age');
```

## الميزات المتقدمة / Advanced Features

### 1. العمليات على المصفوفات / Array Operations

```javascript
// إضافة عناصر للمصفوفة
db.push('users', { id: 1, name: 'محمد' });
db.push('users', { id: 2, name: 'فاطمة' });

// إزالة عنصر من المصفوفة
db.pull('skills', 'PHP');
```

### 2. العمليات الرياضية / Math Operations

```javascript
// زيادة قيمة رقمية
db.set('counter', 0);
db.add('counter', 5); // 5
db.subtract('counter', 2); // 3

// عمليات رياضية متقدمة
db.math('score', '*', 2); // ضرب
db.math('score', '/', 4); // قسمة
db.math('score', '**', 2); // أس
```

### 3. دمج الكائنات / Object Merging

```javascript
db.set('config', { theme: 'dark', lang: 'ar' });
db.merge('config', { notifications: true, theme: 'light' });
// النتيجة: { theme: 'light', lang: 'ar', notifications: true }
```

### 4. البحث والفلترة / Search and Filter

```javascript
// البحث عن قيم معينة
const results = db.find((value, key) => {
    return typeof value === 'string' && value.includes('محمد');
});

// فلترة البيانات
const numbers = db.filter(value => typeof value === 'number');
```

### 5. المعاملات / Transactions

```javascript
// تنفيذ عمليات متعددة بأمان
db.transaction((db) => {
    db.set('account.balance', 1000);
    db.subtract('account.balance', 200);
    db.push('account.transactions', { type: 'withdraw', amount: 200 });
});
```

### 6. مراقبة التغييرات / Watch Changes

```javascript
// مراقبة تغييرات مفتاح معين
db.watch('user.status', (newValue, key) => {
    console.log(`تم تغيير ${key} إلى ${newValue}`);
});

db.set('user.status', 'online'); // سيتم استدعاء callback
```

### 7. النسخ الاحتياطي والاسترجاع / Backup & Restore

```javascript
// عمل نسخة احتياطية
db.backup('./backup.json');

// استرجاع من نسخة احتياطية
db.restore('./backup.json');
```

### 8. الاستيراد والتصدير / Import & Export

```javascript
// تصدير البيانات
const data = db.export();
console.log(data);

// استيراد بيانات
db.import({ newData: 'value' }, true); // true للدمج مع البيانات الموجودة
```

### 9. الإحصائيات / Statistics

```javascript
const stats = db.stats();
console.log(stats);
// {
//   keys: 15,
//   size: 2048,
//   arrays: 3,
//   objects: 5,
//   strings: 4,
//   numbers: 2,
//   booleans: 1
// }
```

## الأحداث / Events

```javascript
// الاستماع للأحداث
db.on('save', (data) => {
    console.log('تم حفظ البيانات');
});

db.on('set', ({ key, value }) => {
    console.log(`تم تعيين ${key} = ${value}`);
});

db.on('delete', (key) => {
    console.log(`تم حذف ${key}`);
});

db.on('error', (error) => {
    console.error('خطأ:', error);
});
```

## خيارات التكوين / Configuration Options

```javascript
const db = new ProDB('./database.json', {
    autosave: true,      // حفظ تلقائي بعد كل تغيير
    pretty: true,        // تنسيق JSON بشكل جميل
    backup: true,        // عمل نسخة احتياطية عند الحفظ
    backupPath: './db.backup.json'  // مسار النسخة الاحتياطية
});
```

## الطرق المتاحة / Available Methods

| الطريقة / Method | الوصف / Description |
|-----------------|---------------------|
| `set(key, value)` | تعيين قيمة |
| `get(key, defaultValue)` | الحصول على قيمة |
| `has(key)` | التحقق من وجود مفتاح |
| `delete(key)` | حذف مفتاح |
| `clear()` | مسح جميع البيانات |
| `push(key, ...values)` | إضافة عناصر لمصفوفة |
| `pull(key, value)` | إزالة عنصر من مصفوفة |
| `add(key, amount)` | زيادة قيمة رقمية |
| `subtract(key, amount)` | إنقاص قيمة رقمية |
| `merge(key, object)` | دمج كائن |
| `find(predicate)` | البحث عن عناصر |
| `filter(predicate)` | فلترة العناصر |
| `keys()` | الحصول على جميع المفاتيح |
| `values()` | الحصول على جميع القيم |
| `entries()` | الحصول على الإدخالات |
| `size()` | عدد المفاتيح |
| `import(data, merge)` | استيراد بيانات |
| `export()` | تصدير البيانات |
| `backup(path)` | عمل نسخة احتياطية |
| `restore(path)` | استرجاع من نسخة احتياطية |
| `transaction(callback)` | تنفيذ معاملة |
| `watch(key, callback)` | مراقبة التغييرات |
| `math(key, operation, value)` | عمليات رياضية |
| `stats()` | إحصائيات قاعدة البيانات |

## أمثلة متقدمة / Advanced Examples

### مثال: نظام إدارة المستخدمين

```javascript
const ProDB = require('pro-db');
const db = new ProDB('./users.json');

// إضافة مستخدم جديد
function addUser(username, email) {
    const userId = Date.now();
    db.set(`users.${userId}`, {
        id: userId,
        username: username,
        email: email,
        createdAt: new Date().toISOString(),
        loginCount: 0
    });
    return userId;
}

// تسجيل دخول المستخدم
function userLogin(userId) {
    db.add(`users.${userId}.loginCount`, 1);
    db.set(`users.${userId}.lastLogin`, new Date().toISOString());
}

// البحث عن مستخدم بالبريد الإلكتروني
function findUserByEmail(email) {
    const results = db.find((user) => user.email === email);
    return results[0]?.value || null;
}

// استخدام
const userId = addUser('ahmed', 'ahmed@example.com');
userLogin(userId);
console.log(findUserByEmail('ahmed@example.com'));
```

### مثال: نظام التكوين

```javascript
const ProDB = require('pro-db');
const config = new ProDB('./config.json');

// تعيين الإعدادات الافتراضية
config.transaction((db) => {
    db.set('app.name', 'My Application');
    db.set('app.version', '1.0.0');
    db.set('app.port', 3000);
    db.set('database.host', 'localhost');
    db.set('database.port', 27017);
    db.set('features.authentication', true);
    db.set('features.notifications', false);
});

// مراقبة تغييرات المنفذ
config.watch('app.port', (newPort) => {
    console.log(`تم تغيير المنفذ إلى: ${newPort}`);
    // إعادة تشغيل الخادم
});
```

## الترخيص / License

MIT

## المساهمة / Contributing

نرحب بالمساهمات! يرجى فتح issue أو pull request.


Contributions are welcome! Please open an issue or submit a pull request.
