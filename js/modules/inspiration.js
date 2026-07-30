/**
 * 选题灵感收集模块
 */
const InspirationModule = {
    inspirations: [],

    init() {
        this.inspirations = Storage.get('inspirations', []);
        if (this.inspirations.length === 0) {
            this.loadDefaultData();
        }
        this.render();
    },

    loadDefaultData() {
        const defaults = [
            {
                id: Date.now() + Math.random(),
                tag: 'vlog',
                title: '一天社工考研人的备考Vlog',
                desc: '记录从早到晚的备考日常，展示学习桌面、时间安排、复习计划，用"挑战一天学习10小时"引入',
                date: Storage.today(),
                account: 'vlog账号'
            },
            {
                id: Date.now() + Math.random() + 1,
                tag: 'plog',
                title: '社工考研笔记Plog分享',
                desc: '拍精美笔记照片+文字标注重点，用"这样记笔记效率翻倍"吸引同频人群',
                date: Storage.today(),
                account: 'plog账号'
            },
            {
                id: Date.now() + Math.random() + 2,
                tag: 'study',
                title: '社会工作三大方法对比速记',
                desc: '个案工作/小组工作/社区工作，用表格对比法拆解核心区别和适用场景',
                date: Storage.today(),
                account: '社工考研账号'
            }
        ];
        this.inspirations = defaults;
        Storage.set('inspirations', this.inspirations);
    },

    render() {
        const container = document.getElementById('mainContent');
        const tagLabels = {
            'vlog': 'Vlog',
            'plog': 'Plog',
            'study': '社工考研',
            'idea': '通用灵感'
        };

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">选题灵感收集</div>
                        <div class="section-header-subtitle">每日灵感来源，二创改编素材库</div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="inspirationAddBtn">+ 新增</button>
                </div>

                <div class="inspiration-add-bar">
                    <select class="input-field" id="inspirationTagSelect" style="max-width:120px">
                        <option value="vlog">Vlog</option>
                        <option value="plog">Plog</option>
                        <option value="study">社工考研</option>
                        <option value="idea">通用灵感</option>
                    </select>
                    <input type="text" class="input-field" id="inspirationInput" placeholder="输入灵感选题..." maxlength="60">
                    <button class="btn btn-primary btn-sm" id="inspirationQuickAdd">添加</button>
                </div>

                <div class="tab-bar">
                    <button class="tab-btn active" data-tag="all">全部</button>
                    <button class="tab-btn" data-tag="vlog">Vlog</button>
                    <button class="tab-btn" data-tag="plog">Plog</button>
                    <button class="tab-btn" data-tag="study">社工考研</button>
                    <button class="tab-btn" data-tag="idea">通用</button>
                </div>

                <div id="inspirationList"></div>
            </div>
        `;

        this.renderList('all');
        this.bindEvents();
    },

    renderList(filter = 'all') {
        const listEl = document.getElementById('inspirationList');
        let items = this.inspirations;

        if (filter !== 'all') {
            items = items.filter(i => i.tag === filter);
        }

        // 按日期倒序
        items = items.sort((a, b) => b.id - a.id);

        if (items.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">💡</div>
                    <div class="empty-state-text">还没有灵感，快来收集吧！</div>
                </div>
            `;
            return;
        }

        const tagLabels = {
            'vlog': 'Vlog选题',
            'plog': 'Plog选题',
            'study': '社工考研',
            'idea': '通用灵感'
        };

        listEl.innerHTML = items.map(item => `
            <div class="inspiration-card">
                <span class="inspiration-tag tag-${item.tag}">${tagLabels[item.tag] || '灵感'}</span>
                <div class="inspiration-title">${this.escapeHtml(item.title)}</div>
                ${item.desc ? `<div class="inspiration-desc">${this.escapeHtml(item.desc)}</div>` : ''}
                <div class="inspiration-meta">
                    <span>${Storage.formatDate(item.date)}</span>
                    ${item.account ? `<span>${item.account}</span>` : ''}
                    <button class="todo-delete" data-id="${item.id}" style="width:24px;height:24px;font-size:14px">✕</button>
                </div>
            </div>
        `).join('');
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        // 快速添加
        const quickAddBtn = document.getElementById('inspirationQuickAdd');
        const input = document.getElementById('inspirationInput');
        const tagSelect = document.getElementById('inspirationTagSelect');

        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => this.quickAdd());
        }
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.quickAdd();
            });
        }

        // 标签筛选
        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderList(btn.dataset.tag);
            });
        });

        // 删除
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('todo-delete')) {
                const id = e.target.dataset.id;
                this.deleteInspiration(id);
            }
        });

        // 新增弹窗按钮（如果存在）
        const addBtn = document.getElementById('inspirationAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddModal());
        }
    },

    quickAdd() {
        const input = document.getElementById('inspirationInput');
        const tagSelect = document.getElementById('inspirationTagSelect');
        const text = input.value.trim();
        if (!text) return;

        this.inspirations.push({
            id: Date.now() + Math.random(),
            tag: tagSelect.value,
            title: text,
            desc: '',
            date: Storage.today(),
            account: tagSelect.value === 'vlog' ? 'vlog账号' : (tagSelect.value === 'plog' ? 'plog账号' : (tagSelect.value === 'study' ? '社工考研账号' : ''))
        });

        Storage.set('inspirations', this.inspirations);
        input.value = '';

        const activeTab = document.querySelector('.tab-btn.active');
        this.renderList(activeTab ? activeTab.dataset.tag : 'all');
    },

    showAddModal() {
        const modal = App.createModal('新增灵感选题', `
            <div class="form-group">
                <label class="form-label">分类标签</label>
                <select class="input-field" id="modalTag">
                    <option value="vlog">Vlog选题</option>
                    <option value="plog">Plog选题</option>
                    <option value="study">社工考研</option>
                    <option value="idea">通用灵感</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">选题标题</label>
                <input type="text" class="input-field" id="modalTitle" placeholder="如：考研倒计时30天备考Vlog">
            </div>
            <div class="form-group">
                <label class="form-label">灵感描述/切入点</label>
                <textarea class="input-field" id="modalDesc" placeholder="描述内容方向、拍摄思路、文案钩子等..."></textarea>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const tag = document.getElementById('modalTag').value;
            const title = document.getElementById('modalTitle').value.trim();
            const desc = document.getElementById('modalDesc').value.trim();
            if (!title) return;

            this.inspirations.push({
                id: Date.now() + Math.random(),
                tag, title, desc,
                date: Storage.today(),
                account: tag === 'vlog' ? 'vlog账号' : (tag === 'plog' ? 'plog账号' : (tag === 'study' ? '社工考研账号' : ''))
            });
            Storage.set('inspirations', this.inspirations);
            App.closeModal();
            this.render();
        });
    },

    deleteInspiration(id) {
        this.inspirations = this.inspirations.filter(i => String(i.id) !== String(id));
        Storage.set('inspirations', this.inspirations);
        const activeTab = document.querySelector('.tab-btn.active');
        this.renderList(activeTab ? activeTab.dataset.tag : 'all');
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
