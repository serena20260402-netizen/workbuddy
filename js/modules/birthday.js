/**
 * 生日提醒模块
 */
const BirthdayModule = {
    birthdays: [],

    init() {
        this.birthdays = Storage.get('birthdays', []);
        if (this.birthdays.length === 0) {
            this.loadDefaultData();
        }
        this.render();
    },

    loadDefaultData() {
        const defaults = [
            { id: Date.now() + Math.random(), name: '妈妈', month: 3, day: 15, relation: '家人', gift: '围巾/花束' },
            { id: Date.now() + Math.random() + 1, name: '爸爸', month: 8, day: 20, relation: '家人', gift: '待定' },
            { id: Date.now() + Math.random() + 2, name: '闺蜜小A', month: 11, day: 5, relation: '朋友', gift: '口红/手账本' },
            { id: Date.now() + Math.random() + 3, name: '室友小B', month: 5, day: 28, relation: '朋友', gift: '零食礼包' }
        ];
        this.birthdays = defaults;
        Storage.set('birthdays', this.birthdays);
    },

    render() {
        const container = document.getElementById('mainContent');

        // 计算倒计时并排序
        const itemsWithCountdown = this.birthdays.map(b => {
            const nextBd = Storage.nextBirthday(b.month, b.day);
            const days = Storage.countdownTo(nextBd);
            return { ...b, days, nextBd };
        }).sort((a, b) => a.days - b.days);

        const upcoming = itemsWithCountdown.filter(b => b.days <= 30);
        const later = itemsWithCountdown.filter(b => b.days > 30);

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">生日提醒</div>
                        <div class="section-header-subtitle">家人朋友生日，提前准备礼物</div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="birthdayAddBtn">+ 新增</button>
                </div>

                ${upcoming.length > 0 ? `
                    <div class="card">
                        <div class="card-title">
                            <span class="card-title-icon">!</span>
                            即将到来（30天内）
                        </div>
                        <div id="upcomingList"></div>
                    </div>
                ` : ''}

                ${later.length > 0 ? `
                    <div class="card">
                        <div class="card-title">
                            <span class="card-title-icon">@</span>
                            今年后续
                        </div>
                        <div id="laterList"></div>
                    </div>
                ` : ''}

                ${itemsWithCountdown.length === 0 ? `
                    <div class="empty-state">
                        <div class="empty-state-icon">生日</div>
                        <div class="empty-state-text">还没有生日提醒记录</div>
                    </div>
                ` : ''}
            </div>
        `;

        if (upcoming.length > 0) this.renderList(upcoming, 'upcomingList', true);
        if (later.length > 0) this.renderList(later, 'laterList', false);

        const addBtn = document.getElementById('birthdayAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddModal());
        }

        // 删除
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('todo-delete')) {
                const id = e.target.dataset.id;
                this.deleteBirthday(id);
            }
        });
    },

    renderList(items, elId, isUrgent) {
        const listEl = document.getElementById(elId);
        if (!listEl) return;

        listEl.innerHTML = items.map(b => `
            <div class="birthday-card ${isUrgent && b.days <= 7 ? 'urgent' : ''}">
                <div class="birthday-avatar" style="font-size:16px;font-weight:700;color:var(--primary-dark);background:var(--primary-bg-light);display:flex;align-items:center;justify-content:center;border-radius:50%;width:48px;height:48px">${this.escapeHtml(b.name.charAt(0))}</div>
                <div class="birthday-info">
                    <div class="birthday-name">${this.escapeHtml(b.name)}</div>
                    <div class="birthday-date">${b.month}月${b.day}日 · ${b.relation}</div>
                    ${b.gift ? `<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">礼物: ${this.escapeHtml(b.gift)}</div>` : ''}
                </div>
                <div class="birthday-countdown">
                    <div class="birthday-days">${b.days}</div>
                    <div class="birthday-days-label">天后</div>
                </div>
                <button class="todo-delete" data-id="${b.id}" style="margin-left:8px">✕</button>
            </div>
        `).join('');
    },

    showAddModal() {
        const modal = App.createModal('新增生日提醒', `
            <div class="form-group">
                <label class="form-label">姓名</label>
                <input type="text" class="input-field" id="bdName" placeholder="如：妈妈、小明">
            </div>
            <div class="form-group">
                <label class="form-label">关系</label>
                <select class="input-field" id="bdRelation">
                    <option value="家人">家人</option>
                    <option value="朋友">朋友</option>
                    <option value="同事">同事</option>
                    <option value="同学">同学</option>
                    <option value="其他">其他</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">月份</label>
                    <input type="number" class="input-field" id="bdMonth" min="1" max="12" placeholder="1-12">
                </div>
                <div class="form-group">
                    <label class="form-label">日期</label>
                    <input type="number" class="input-field" id="bdDay" min="1" max="31" placeholder="1-31">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">礼物建议（可选）</label>
                <input type="text" class="input-field" id="bdGift" placeholder="如：围巾、花束、口红">
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const name = document.getElementById('bdName').value.trim();
            const month = parseInt(document.getElementById('bdMonth').value);
            const day = parseInt(document.getElementById('bdDay').value);
            if (!name || !month || !day) return;

            this.birthdays.push({
                id: Date.now() + Math.random(),
                name,
                month, day,
                relation: document.getElementById('bdRelation').value,
                gift: document.getElementById('bdGift').value.trim()
            });
            Storage.set('birthdays', this.birthdays);
            App.closeModal();
            this.render();
        });
    },

    deleteBirthday(id) {
        this.birthdays = this.birthdays.filter(b => String(b.id) !== String(id));
        Storage.set('birthdays', this.birthdays);
        this.render();
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
