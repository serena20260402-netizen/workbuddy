/**
 * Storage - localStorage 持久化存储层
 * 统一管理所有模块的数据读写
 */
const Storage = {
    prefix: 'workbuddy_',

    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(this.prefix + key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    remove(key) {
        localStorage.removeItem(this.prefix + key);
    },

    // 获取今天日期字符串 YYYY-MM-DD
    today() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    },

    // 格式化日期显示
    formatDate(dateStr) {
        const d = new Date(dateStr);
        return `${d.getMonth() + 1}月${d.getDate()}日`;
    },

    // 获取星期几
    getWeek(date = new Date()) {
        const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        return weeks[date.getDay()];
    },

    // 计算两个日期间隔天数
    daysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diff = Math.abs(d2 - d1);
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    },

    // 获取下几个生日日期（处理年度）
    nextBirthday(month, day) {
        const now = new Date();
        let bd = new Date(now.getFullYear(), month - 1, day);
        if (bd < now) {
            bd = new Date(now.getFullYear() + 1, month - 1, day);
        }
        return bd;
    },

    // 倒计时天数
    countdownTo(date) {
        const now = new Date();
        const diff = date - now;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
};
