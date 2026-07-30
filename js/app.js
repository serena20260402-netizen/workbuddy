/**
 * 主应用控制器
 */
const App = {
    currentModule: 'todo',
    modules: {
        todo: TodoModule,
        inspiration: InspirationModule,
        trending: TrendingModule,
        english: EnglishModule,
        weightloss: WeightLossModule,
        dance: DanceModule,
        birthday: BirthdayModule,
        outfit: OutfitModule,
        account: AccountModule
    },

    init() {
        this.updateHeader();
        this.renderMascot();
        this.bindNavEvents();
        // 默认收起侧边栏，直接显示待办内容
        document.getElementById('sidebar').classList.add('closed');
        this.switchModule('todo');
    },

    renderMascot() {
        const el = document.getElementById('headerMascot');
        if (!el) return;
        el.innerHTML = `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
            <!-- 脸 -->
            <ellipse cx="40" cy="40" rx="22" ry="24" fill="#FFE4C4" stroke="#DEB887" stroke-width="1.5"/>
            <!-- 眉毛（粗粗的） -->
            <path d="M25 30 Q31 26 37 30" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M43 30 Q49 26 55 30" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- 眼睛 -->
            <circle cx="32" cy="36" r="3" fill="#333"/>
            <circle cx="48" cy="36" r="3" fill="#333"/>
            <!-- 腮红 -->
            <circle cx="26" cy="44" r="5" fill="#FFB6C1" opacity="0.6"/>
            <circle cx="54" cy="44" r="5" fill="#FFB6C1" opacity="0.6"/>
            <!-- 嘴 -->
            <path d="M34 48 Q40 53 46 48" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <!-- 头发（黑色块） -->
            <path d="M18 30 Q23 14 40 12 Q57 14 62 30 Q60 22 50 19 Q45 14 40 16 Q35 14 30 19 Q20 22 18 30 Z" fill="#333"/>
            <!-- 红色T恤领子 -->
            <path d="M28 64 Q40 60 52 64 L50 72 Q40 70 30 72 Z" fill="#FF6B6B"/>
        </svg>`;
    },

    updateHeader() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        const week = Storage.getWeek(now);
        const hour = now.getHours();

        document.getElementById('currentDate').textContent = `${y}.${m}.${d}`;
        document.getElementById('currentWeek').textContent = week;

        let greeting = '';
        if (hour < 6) greeting = '夜深了，注意休息';
        else if (hour < 9) greeting = '早安，新的一天开始了';
        else if (hour < 12) greeting = '上午好，保持专注';
        else if (hour < 14) greeting = '中午好，记得午休';
        else if (hour < 18) greeting = '下午好，继续加油';
        else if (hour < 22) greeting = '晚上好，放松一下';
        else greeting = '晚安时间';

        document.getElementById('greeting').textContent = greeting;
    },

    bindNavEvents() {
        // 侧边栏导航 - 点击后切换模块并自动收起侧边栏
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.addEventListener('click', () => {
                const module = item.dataset.module;
                this.switchModule(module);
                this.closeSidebar();
            });
        });

        // 菜单按钮 - 打开/收起侧边栏
        const menuToggle = document.getElementById('menuToggle');
        const sidebarClose = document.getElementById('sidebarClose');
        const overlay = document.getElementById('modalOverlay');

        menuToggle.addEventListener('click', () => this.toggleSidebar());
        if (sidebarClose) {
            sidebarClose.addEventListener('click', () => this.closeSidebar());
        }

        // 点击遮罩关闭侧边栏（仅在没有 modal 时）
        const sidebarEl = document.getElementById('sidebar');
        overlay.addEventListener('click', (e) => {
            const modal = overlay.querySelector('.modal');
            if (e.target === overlay && !modal && !sidebarEl.classList.contains('closed')) {
                this.closeSidebar();
            }
        });
    },

    switchModule(moduleName) {
        this.currentModule = moduleName;

        // 更新侧边栏激活状态
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.toggle('active', item.dataset.module === moduleName);
        });

        // 清除主内容
        const main = document.getElementById('mainContent');
        main.innerHTML = '';

        // 初始化对应模块
        const module = this.modules[moduleName];
        if (module && typeof module.init === 'function') {
            module.init();
        }

        // 滚动到顶部
        main.scrollTop = 0;
    },

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menuToggle');
        const overlay = document.getElementById('modalOverlay');

        sidebar.classList.toggle('closed');
        menuToggle.classList.toggle('active');

        // 如果侧边栏打开（没有 closed 类），显示遮罩
        if (!sidebar.classList.contains('closed')) {
            overlay.classList.add('active');
        } else {
            const modal = overlay.querySelector('.modal');
            if (!modal) overlay.classList.remove('active');
        }
    },

    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menuToggle');
        const overlay = document.getElementById('modalOverlay');

        sidebar.classList.add('closed');
        menuToggle.classList.remove('active');
        const modal = overlay.querySelector('.modal');
        if (!modal) overlay.classList.remove('active');
    },

    // 创建模态弹窗
    createModal(title, bodyHTML) {
        const overlay = document.getElementById('modalOverlay');
        overlay.classList.add('active');
        overlay.style.zIndex = '500';

        // 移除旧modal
        const oldModal = overlay.querySelector('.modal');
        if (oldModal) oldModal.remove();

        // 创建新modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-header">
                <span class="modal-title">${title}</span>
                <button class="modal-close">✕</button>
            </div>
            <div class="modal-body">${bodyHTML}</div>
            <div class="modal-footer">
                <button class="btn btn-outline" id="modalCancelBtn">取消</button>
                <button class="btn btn-primary">确认</button>
            </div>
        `;
        overlay.appendChild(modal);

        // 绑定关闭事件
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
        modal.querySelector('#modalCancelBtn').addEventListener('click', () => this.closeModal());

        return modal;
    },

    closeModal() {
        const overlay = document.getElementById('modalOverlay');
        const modal = overlay.querySelector('.modal');
        if (modal) modal.remove();
        overlay.classList.remove('active');
        overlay.style.zIndex = '500';
    },

    // Toast 提示
    showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 9999;
            animation: fadeIn 0.2s;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
};

// 启动应用
document.addEventListener('DOMContentLoaded', () => App.init());
