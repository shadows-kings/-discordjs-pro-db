// index.js
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

class ProDB extends EventEmitter {
    constructor(filePath = './database.json', options = {}) {
        super();
        this.filePath = path.resolve(filePath);
        this.options = {
            autosave: true,
            pretty: true,
            backup: false,
            backupPath: `${this.filePath}.backup`,
            encryptionKey: null,
            ...options
        };
        
        this.data = {};
        this.init();
    }

    // تهيئة قاعدة البيانات
    init() {
        try {
            if (fs.existsSync(this.filePath)) {
                const content = fs.readFileSync(this.filePath, 'utf8');
                this.data = JSON.parse(content);
                this.emit('ready', this.data);
            } else {
                this.save();
                this.emit('created', this.filePath);
            }
        } catch (error) {
            this.emit('error', error);
            this.data = {};
            this.save();
        }
    }

    // حفظ البيانات
    save() {
        try {
            if (this.options.backup && fs.existsSync(this.filePath)) {
                fs.copyFileSync(this.filePath, this.options.backupPath);
            }
            
            const content = this.options.pretty 
                ? JSON.stringify(this.data, null, 2)
                : JSON.stringify(this.data);
            
            fs.writeFileSync(this.filePath, content, 'utf8');
            this.emit('save', this.data);
            return true;
        } catch (error) {
            this.emit('error', error);
            return false;
        }
    }

    // تعيين قيمة
    set(key, value) {
        const keys = key.split('.');
        let current = this.data;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) {
                current[keys[i]] = {};
            }
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
        
        if (this.options.autosave) this.save();
        this.emit('set', { key, value });
        return this;
    }

    // الحصول على قيمة
    get(key, defaultValue = null) {
        if (!key) return this.data;
        
        const keys = key.split('.');
        let current = this.data;
        
        for (const k of keys) {
            if (current[k] === undefined) {
                return defaultValue;
            }
            current = current[k];
        }
        
        return current;
    }

    // التحقق من وجود مفتاح
    has(key) {
        return this.get(key) !== null;
    }

    // حذف مفتاح
    delete(key) {
        const keys = key.split('.');
        let current = this.data;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) return false;
            current = current[keys[i]];
        }
        
        const deleted = delete current[keys[keys.length - 1]];
        
        if (deleted && this.options.autosave) this.save();
        this.emit('delete', key);
        return deleted;
    }

    // مسح كل البيانات
    clear() {
        this.data = {};
        if (this.options.autosave) this.save();
        this.emit('clear');
        return this;
    }

    // إضافة عنصر لمصفوفة
    push(key, ...values) {
        const arr = this.get(key, []);
        if (!Array.isArray(arr)) {
            throw new Error(`Key "${key}" is not an array`);
        }
        arr.push(...values);
        this.set(key, arr);
        return arr.length;
    }

    // إزالة عنصر من مصفوفة
    pull(key, value) {
        const arr = this.get(key, []);
        if (!Array.isArray(arr)) {
            throw new Error(`Key "${key}" is not an array`);
        }
        const filtered = arr.filter(item => item !== value);
        this.set(key, filtered);
        return filtered.length;
    }

    // زيادة قيمة رقمية
    add(key, amount = 1) {
        const current = this.get(key, 0);
        if (typeof current !== 'number') {
            throw new Error(`Key "${key}" is not a number`);
        }
        const newValue = current + amount;
        this.set(key, newValue);
        return newValue;
    }

    // إنقاص قيمة رقمية
    subtract(key, amount = 1) {
        return this.add(key, -amount);
    }

    // دمج كائن
    merge(key, object) {
        const current = this.get(key, {});
        if (typeof current !== 'object' || Array.isArray(current)) {
            throw new Error(`Key "${key}" is not an object`);
        }
        const merged = { ...current, ...object };
        this.set(key, merged);
        return merged;
    }

    // البحث في البيانات
    find(predicate) {
        const results = [];
        
        const search = (obj, path = '') => {
            for (const [key, value] of Object.entries(obj)) {
                const currentPath = path ? `${path}.${key}` : key;
                
                if (predicate(value, key, currentPath)) {
                    results.push({ key: currentPath, value });
                }
                
                if (typeof value === 'object' && !Array.isArray(value)) {
                    search(value, currentPath);
                }
            }
        };
        
        search(this.data);
        return results;
    }

    // فلترة البيانات
    filter(predicate) {
        return this.find(predicate).map(item => item.value);
    }

    // الحصول على جميع المفاتيح
    keys() {
        const keys = [];
        
        const getKeys = (obj, prefix = '') => {
            for (const key of Object.keys(obj)) {
                const fullKey = prefix ? `${prefix}.${key}` : key;
                keys.push(fullKey);
                
                if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                    getKeys(obj[key], fullKey);
                }
            }
        };
        
        getKeys(this.data);
        return keys;
    }

    // الحصول على جميع القيم
    values() {
        const values = [];
        
        const getValues = (obj) => {
            for (const value of Object.values(obj)) {
                values.push(value);
                
                if (typeof value === 'object' && !Array.isArray(value)) {
                    getValues(value);
                }
            }
        };
        
        getValues(this.data);
        return values;
    }

    // الحصول على الإدخالات
    entries() {
        return this.keys().map(key => [key, this.get(key)]);
    }

    // حجم البيانات
    size() {
        return this.keys().length;
    }

    // استيراد بيانات
    import(data, merge = false) {
        if (merge) {
            this.data = { ...this.data, ...data };
        } else {
            this.data = data;
        }
        
        if (this.options.autosave) this.save();
        this.emit('import', data);
        return this;
    }

    // تصدير البيانات
    export() {
        return JSON.parse(JSON.stringify(this.data));
    }

    // نسخ احتياطي
    backup(backupPath) {
        const path = backupPath || this.options.backupPath;
        try {
            fs.copyFileSync(this.filePath, path);
            this.emit('backup', path);
            return true;
        } catch (error) {
            this.emit('error', error);
            return false;
        }
    }

    // استرجاع من نسخة احتياطية
    restore(backupPath) {
        const path = backupPath || this.options.backupPath;
        try {
            const content = fs.readFileSync(path, 'utf8');
            this.data = JSON.parse(content);
            this.save();
            this.emit('restore', path);
            return true;
        } catch (error) {
            this.emit('error', error);
            return false;
        }
    }

    // تنفيذ دالة على كل عنصر
    forEach(callback) {
        this.entries().forEach(([key, value]) => {
            callback(value, key);
        });
    }

    // تحويل لكائن عادي
    toObject() {
        return this.export();
    }

    // تحويل لنص JSON
    toJSON() {
        return JSON.stringify(this.data, null, 2);
    }

    // عمليات متقدمة
    
    // عملية transaction
    transaction(callback) {
        const backup = JSON.parse(JSON.stringify(this.data));
        try {
            callback(this);
            if (this.options.autosave) this.save();
            return true;
        } catch (error) {
            this.data = backup;
            this.emit('error', error);
            return false;
        }
    }

    // مراقبة التغييرات
    watch(key, callback) {
        const watchKey = `watch:${key}`;
        this.on(watchKey, callback);
        
        // Override set method for this key
        const originalSet = this.set.bind(this);
        this.set = function(k, value) {
            const result = originalSet(k, value);
            if (k === key || k.startsWith(`${key}.`)) {
                this.emit(watchKey, value, k);
            }
            return result;
        };
    }

    // إلغاء المراقبة
    unwatch(key, callback) {
        this.removeListener(`watch:${key}`, callback);
    }

    // عمليات رياضية
    math(key, operation, value) {
        const current = this.get(key, 0);
        let result;
        
        switch(operation) {
            case '+':
            case 'add':
                result = current + value;
                break;
            case '-':
            case 'subtract':
                result = current - value;
                break;
            case '*':
            case 'multiply':
                result = current * value;
                break;
            case '/':
            case 'divide':
                result = current / value;
                break;
            case '%':
            case 'modulo':
                result = current % value;
                break;
            case '**':
            case 'power':
                result = Math.pow(current, value);
                break;
            default:
                throw new Error(`Unknown operation: ${operation}`);
        }
        
        this.set(key, result);
        return result;
    }

    // البحث والاستبدال
    replace(searchValue, replaceValue) {
        const json = JSON.stringify(this.data);
        const updated = json.replace(
            new RegExp(searchValue, 'g'), 
            replaceValue
        );
        this.data = JSON.parse(updated);
        if (this.options.autosave) this.save();
        return this;
    }

    // إحصائيات
    stats() {
        const json = JSON.stringify(this.data);
        return {
            keys: this.keys().length,
            size: Buffer.byteLength(json, 'utf8'),
            arrays: this.filter(Array.isArray).length,
            objects: this.filter(v => typeof v === 'object' && !Array.isArray(v)).length,
            strings: this.filter(v => typeof v === 'string').length,
            numbers: this.filter(v => typeof v === 'number').length,
            booleans: this.filter(v => typeof v === 'boolean').length
        };
    }
}

// تصدير الصنف
module.exports = ProDB;

// للاستخدام مع ES6
module.exports.default = ProDB;