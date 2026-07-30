/**
 * 舞蹈学习模块
 */
const DanceModule = {
    dances: [],

    init() {
        this.dances = Storage.get('dances', []);
        if (this.dances.length === 0) {
            this.loadDefaultData();
        }
        this.render();
    },

    loadDefaultData() {
        const defaults = [
            {
                id: Date.now() + Math.random(),
                name: '基础律动训练',
                level: 'easy',
                progress: 60,
                steps: 8,
                completedSteps: 5,
                videoUrl: '',
                notes: '注意身体分离度，胸部isolations要多练',
                date: Storage.today()
            },
            {
                id: Date.now() + Math.random() + 1,
                name: 'K-pop编舞 - Pink Venom',
                level: 'hard',
                progress: 25,
                steps: 16,
                completedSteps: 4,
                videoUrl: '',
                notes: '副歌部分手臂动作复杂，需要分段慢练',
                date: Storage.today()
            },
            {
                id: Date.now() + Math.random() + 2,
                name: 'Urban基础 - Groove练习',
                level: 'medium',
                progress: 80,
                steps: 10,
                completedSteps: 8,
                videoUrl: '',
                notes: '找重心下沉的感觉，膝盖放松',
                date: Storage.today()
            }
        ];
        this.dances = defaults;
        Storage.set('dances', this.dances);
    },

    render() {
        const container = document.getElementById('mainContent');
        const levelLabels = { easy: '入门', medium: '进阶', hard: '挑战' };

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">舞蹈学习</div>
                        <div class="section-header-subtitle">舞蹈进度追踪与练习笔记</div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="danceAddBtn">+ 新增</button>
                </div>

                <div class="tab-bar">
                    <button class="tab-btn active" data-filter="all">全部</button>
                    <button class="tab-btn" data-filter="easy">入门</button>
                    <button class="tab-btn" data-filter="medium">进阶</button>
                    <button class="tab-btn" data-filter="hard">挑战</button>
                </div>

                <div id="danceList"></div>
            </div>
        `;

        this.renderList('all');
        this.bindEvents();
    },

    renderList(filter = 'all') {
        const listEl = document.getElementById('danceList');
        let items = this.dances.sort((a, b) => b.id - a.id);

        if (filter !== 'all') {
            items = items.filter(d => d.level === filter);
        }

        const levelLabels = { easy: '入门', medium: '进阶', hard: '挑战' };

        if (items.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">💃</div>
                    <div class="empty-state-text">还没有舞蹈学习记录</div>
                </div>
            `;
            return;
        }

        listEl.innerHTML = items.map(d => `
            <div class="dance-card">
                <div class="dance-header">
                    <span class="dance-name">${this.escapeHtml(d.name)}</span>
                    <span class="dance-level level-${d.level}">${levelLabels[d.level]}</span>
                </div>
                <div class="dance-progress-bar">
                    <div class="dance-progress-fill" style="width:${d.progress}%"></div>
                </div>
                <div class="dance-meta">
                    <span>进度 ${d.completedSteps}/${d.steps} 个动作</span>
                    <span>${d.progress}%</span>
                </div>
                ${d.notes ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:8px;padding:8px;background:var(--bg-page);border-radius:6px">笔记: ${this.escapeHtml(d.notes)}</div>` : ''}
                <div class="dance-actions">
                    <button class="btn btn-outline btn-sm" data-id="${d.id}" data-action="progress">更新进度</button>
                    <button class="btn btn-outline btn-sm" data-id="${d.id}" data-action="edit">编辑</button>
                    <button class="btn btn-outline btn-sm" data-id="${d.id}" data-action="delete" style="color:#E74C3C">删除</button>
                </div>
            </div>
        `).join('');
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderList(btn.dataset.filter);
            });
        });

        container.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const id = btn.dataset.id;
            const action = btn.dataset.action;

            if (action === 'progress') this.updateProgress(id);
            else if (action === 'edit') this.showEditModal(id);
            else if (action === 'delete') this.deleteDance(id);
        });

        const addBtn = document.getElementById('danceAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddModal());
        }
    },

    updateProgress(id) {
        const dance = this.dances.find(d => String(d.id) === String(id));
        if (!dance) return;

        const modal = App.createModal('更新舞蹈进度', `
            <div class="form-group">
                <label class="form-label">${this.escapeHtml(dance.name)}</label>
                <div style="display:flex;align-items:center;gap:8px">
                    <input type="range" id="progressRange" min="0" max="100" value="${dance.progress}" style="flex:1">
                    <span id="progressValue" style="font-weight:700;color:var(--primary-dark);min-width:40px">${dance.progress}%</span>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">已完成动作数</label>
                    <input type="number" class="input-field" id="completedSteps" value="${dance.completedSteps}" min="0" max="${dance.steps}">
                </div>
                <div class="form-group">
                    <label class="form-label">总动作数</label>
                    <input type="number" class="input-field" id="totalSteps" value="${dance.steps}" min="1">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">练习笔记</label>
                <textarea class="input-field" id="danceNotes" placeholder="记录练习要点...">${dance.notes || ''}</textarea>
            </div>
        `);

        const range = document.getElementById('progressRange');
        const valueLabel = document.getElementById('progressValue');
        range.addEventListener('input', () => {
            valueLabel.textContent = range.value + '%';
        });

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            dance.progress = parseInt(range.value);
            dance.completedSteps = parseInt(document.getElementById('completedSteps').value) || 0;
            dance.steps = parseInt(document.getElementById('totalSteps').value) || dance.steps;
            dance.notes = document.getElementById('danceNotes').value.trim();
            Storage.set('dances', this.dances);
            App.closeModal();
            const activeTab = document.querySelector('.tab-btn.active');
            this.renderList(activeTab ? activeTab.dataset.filter : 'all');
        });
    },

    showAddModal() {
        const modal = App.createModal('新增舞蹈学习', `
            <div class="form-group">
                <label class="form-label">舞蹈名称</label>
                <input type="text" class="input-field" id="danceName" placeholder="如：K-pop编舞、街舞基础">
            </div>
            <div class="form-group">
                <label class="form-label">难度等级</label>
                <select class="input-field" id="danceLevel">
                    <option value="easy">入门</option>
                    <option value="medium">进阶</option>
                    <option value="hard">挑战</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">总动作/步骤数</label>
                <input type="number" class="input-field" id="danceSteps" value="8" min="1">
            </div>
            <div class="form-group">
                <label class="form-label">练习笔记</label>
                <textarea class="input-field" id="danceNotes" placeholder="记录练习要点、难点..."></textarea>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const name = document.getElementById('danceName').value.trim();
            if (!name) return;

            this.dances.push({
                id: Date.now() + Math.random(),
                name,
                level: document.getElementById('danceLevel').value,
                progress: 0,
                steps: parseInt(document.getElementById('danceSteps').value) || 8,
                completedSteps: 0,
                notes: document.getElementById('danceNotes').value.trim(),
                date: Storage.today()
            });
            Storage.set('dances', this.dances);
            App.closeModal();
            const activeTab = document.querySelector('.tab-btn.active');
            this.renderList(activeTab ? activeTab.dataset.filter : 'all');
        });
    },

    showEditModal(id) {
        const dance = this.dances.find(d => String(d.id) === String(id));
        if (!dance) return;

        const modal = App.createModal('编辑舞蹈信息', `
            <div class="form-group">
                <label class="form-label">舞蹈名称</label>
                <input type="text" class="input-field" id="editDanceName" value="${this.escapeHtml(dance.name)}">
            </div>
            <div class="form-group">
                <label class="form-label">难度等级</label>
                <select class="input-field" id="editDanceLevel">
                    <option value="easy" ${dance.level === 'easy' ? 'selected' : ''}>入门</option>
                    <option value="medium" ${dance.level === 'medium' ? 'selected' : ''}>进阶</option>
                    <option value="hard" ${dance.level === 'hard' ? 'selected' : ''}>挑战</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">总动作/步骤数</label>
                <input type="number" class="input-field" id="editDanceSteps" value="${dance.steps}" min="1">
            </div>
            <div class="form-group">
                <label class="form-label">练习笔记</label>
                <textarea class="input-field" id="editDanceNotes">${dance.notes || ''}</textarea>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            dance.name = document.getElementById('editDanceName').value.trim();
            dance.level = document.getElementById('editDanceLevel').value;
            dance.steps = parseInt(document.getElementById('editDanceSteps').value) || dance.steps;
            dance.notes = document.getElementById('editDanceNotes').value.trim();
            Storage.set('dances', this.dances);
            App.closeModal();
            const activeTab = document.querySelector('.tab-btn.active');
            this.renderList(activeTab ? activeTab.dataset.filter : 'all');
        });
    },

    deleteDance(id) {
        this.dances = this.dances.filter(d => String(d.id) !== String(id));
        Storage.set('dances', this.dances);
        const activeTab = document.querySelector('.tab-btn.active');
        this.renderList(activeTab ? activeTab.dataset.filter : 'all');
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
