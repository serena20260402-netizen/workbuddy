/**
 * 日常记账模块
 * 支持多账本（旅游、生活、美妆、美食等），预算追踪
 */
const AccountModule = {
    books: [],
    records: [],

    init() {
        this.books = Storage.get('accountBooks', []);
        this.records = Storage.get('accountRecords', []);
        if (this.books.length === 0) {
            this.loadDefaultData();
        }
        this.render();
    },

    loadDefaultData() {
        const defaults = [
            { id: 1, name: '旅游基金', budget: 5000, spent: 1200, color: 'travel', icon: 'T' },
            { id: 2, name: '日常生活', budget: 3000, spent: 1850, color: 'life', icon: 'L' },
            { id: 3, name: '美妆护肤', budget: 800, spent: 420, color: 'beauty', icon: 'B' }
        ];
        this.books = defaults;

        // 默认记录
        this.records = [
            { id: Date.now() + 1, bookId: 1, type: 'expense', amount: 680, note: '机票定金', date: Storage.today() },
            { id: Date.now() + 2, bookId: 1, type: 'expense', amount: 520, note: '酒店预订', date: Storage.today() },
            { id: Date.now() + 3, bookId: 2, type: 'expense', amount: 35, note: '午餐', date: Storage.today() },
            { id: Date.now() + 4, bookId: 2, type: 'expense', amount: 88, note: '超市采购', date: Storage.today() },
            { id: Date.now() + 5, bookId: 3, type: 'expense', amount: 199, note: '粉底液', date: Storage.today() },
            { id: Date.now() + 6, bookId: 3, type: 'expense', amount: 221, note: '精华液', date: Storage.today() },
            { id: Date.now() + 7, bookId: 2, type: 'income', amount: 500, note: '闲鱼卖出', date: Storage.today() }
        ];

        Storage.set('accountBooks', this.books);
        Storage.set('accountRecords', this.records);
    },

    render() {
        const container = document.getElementById('mainContent');
        const today = Storage.today();
        const todayRecords = this.records.filter(r => r.date === today);
        const totalExpense = todayRecords.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);
        const totalIncome = todayRecords.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">日常记账</div>
                        <div class="section-header-subtitle">多账本管理 + 预算追踪</div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="addRecordBtn">+ 记一笔</button>
                </div>

                <!-- 今日汇总 -->
                <div class="account-summary">
                    <div class="account-summary-card">
                        <div class="account-summary-label">今日支出</div>
                        <div class="account-summary-value expense">${totalExpense.toFixed(2)}</div>
                    </div>
                    <div class="account-summary-card">
                        <div class="account-summary-label">今日收入</div>
                        <div class="account-summary-value income">${totalIncome.toFixed(2)}</div>
                    </div>
                </div>

                <!-- 账本列表 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">#</span>
                        我的账本
                        <button class="btn btn-outline btn-sm" id="addBookBtn" style="margin-left:auto">新建账本</button>
                    </div>
                    <div id="bookList"></div>
                </div>

                <!-- 今日记录 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">$</span>
                        今日记录
                    </div>
                    <div id="recordList"></div>
                </div>

                <div class="shin-footer">
                    <div class="shin-footer-deco" id="shinFooterDeco"></div>
                    <div>记账要坚持哦~ 加油！</div>
                </div>
            </div>
        `;

        this.renderBooks();
        this.renderRecords();
        this.renderFooterDeco();
        this.bindEvents();
    },

    renderBooks() {
        const listEl = document.getElementById('bookList');
        if (!listEl) return;

        const colorMap = {
            travel: '#FF8C69', life: '#5DADE2', beauty: '#FFB6C1',
            food: '#FFE66D', shopping: '#48C9B0', other: '#DEB887'
        };

        listEl.innerHTML = this.books.map(book => {
            const percent = book.budget > 0 ? Math.min(100, Math.round((book.spent / book.budget) * 100)) : 0;
            const remaining = book.budget - book.spent;
            const isOver = remaining < 0;
            const barColor = colorMap[book.color] || '#5DADE2';

            return `
                <div class="account-book-card" data-color="${book.color}">
                    <div class="account-book-header">
                        <span class="account-book-name">${book.icon} ${this.escapeHtml(book.name)}</span>
                        <button class="account-delete" data-book-id="${book.id}" title="删除账本">✕</button>
                    </div>
                    <div class="account-book-amount">${book.spent.toFixed(2)} / ${book.budget.toFixed(2)}</div>
                    <div class="account-book-progress">
                        <div class="account-book-progress-fill" style="width:${percent}%;background:${barColor}"></div>
                    </div>
                    <div class="account-book-meta">
                        <span>已用 ${percent}%</span>
                        <span style="color:${isOver ? '#E74C3C' : '#27AE60'}">${isOver ? '超支 ' : '剩余 '}${Math.abs(remaining).toFixed(2)}</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    renderRecords() {
        const listEl = document.getElementById('recordList');
        if (!listEl) return;

        const today = Storage.today();
        const todayRecords = this.records.filter(r => r.date === today).sort((a, b) => b.id - a.id);
        const bookMap = {};
        this.books.forEach(b => bookMap[b.id] = b);

        const iconMap = { travel: 'T', life: 'L', beauty: 'B', food: 'F', shopping: 'S', other: 'O' };
        const colorMap = {
            travel: '#FF8C69', life: '#5DADE2', beauty: '#FFB6C1',
            food: '#FFE66D', shopping: '#48C9B0', other: '#DEB887'
        };

        if (todayRecords.length === 0) {
            listEl.innerHTML = `<div class="empty-state" style="padding:20px"><div class="empty-state-text">今天还没有记账记录</div></div>`;
            return;
        }

        listEl.innerHTML = todayRecords.map(r => {
            const book = bookMap[r.bookId] || { name: '未知', color: 'other', icon: '?' };
            const bgColor = colorMap[book.color] || '#5DADE2';
            return `
                <div class="account-record-item">
                    <div class="account-record-icon" style="background:${bgColor}20;color:${bgColor}">${book.icon || '?'}</div>
                    <div class="account-record-info">
                        <div class="account-record-note">${this.escapeHtml(r.note || '无备注')}</div>
                        <div class="account-record-date">${book.name}</div>
                    </div>
                    <span class="account-record-amount ${r.type}">${r.type === 'expense' ? '-' : '+'}${r.amount.toFixed(2)}</span>
                    <button class="account-delete" data-record-id="${r.id}">✕</button>
                </div>
            `;
        }).join('');
    },

    renderFooterDeco() {
        const el = document.getElementById('shinFooterDeco');
        if (!el) return;
        el.innerHTML = this.getShinSVG(40);
    },

    getShinSVG(size) {
        const s = size || 56;
        return `<svg viewBox="0 0 80 80" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg">
            <!-- 脸 -->
            <ellipse cx="40" cy="38" rx="20" ry="22" fill="#FFE4C4" stroke="#DEB887" stroke-width="1"/>
            <!-- 眉毛 -->
            <path d="M28 30 Q32 27 36 30" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M44 30 Q48 27 52 30" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <!-- 眼睛 -->
            <circle cx="33" cy="35" r="2.5" fill="#333"/>
            <circle cx="47" cy="35" r="2.5" fill="#333"/>
            <!-- 腮红 -->
            <circle cx="28" cy="42" r="4" fill="#FFB6C1" opacity="0.5"/>
            <circle cx="52" cy="42" r="4" fill="#FFB6C1" opacity="0.5"/>
            <!-- 嘴 -->
            <path d="M35 46 Q40 50 45 46" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
            <!-- 头发 -->
            <path d="M20 28 Q25 15 40 14 Q55 15 60 28 Q58 22 50 20 Q45 16 40 17 Q35 16 30 20 Q22 22 20 28 Z" fill="#333"/>
        </svg>`;
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        const addRecordBtn = document.getElementById('addRecordBtn');
        if (addRecordBtn) {
            addRecordBtn.addEventListener('click', () => this.showAddRecordModal());
        }

        const addBookBtn = document.getElementById('addBookBtn');
        if (addBookBtn) {
            addBookBtn.addEventListener('click', () => this.showAddBookModal());
        }

        container.addEventListener('click', (e) => {
            if (e.target.hasAttribute('data-record-id')) {
                this.deleteRecord(e.target.dataset.recordId);
            }
            if (e.target.hasAttribute('data-book-id')) {
                if (confirm('确定删除这个账本吗？相关记录也会删除。')) {
                    this.deleteBook(e.target.dataset.bookId);
                }
            }
        });
    },

    showAddRecordModal() {
        const bookOptions = this.books.map(b =>
            `<option value="${b.id}">${b.icon} ${b.name}</option>`
        ).join('');

        const modal = App.createModal('记一笔', `
            <div class="form-group">
                <label class="form-label">选择账本</label>
                <select class="input-field" id="recBookId">
                    ${bookOptions}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">类型</label>
                <select class="input-field" id="recType">
                    <option value="expense">支出</option>
                    <option value="income">收入</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">金额</label>
                <input type="number" class="input-field" id="recAmount" placeholder="0.00" step="0.01">
            </div>
            <div class="form-group">
                <label class="form-label">备注</label>
                <input type="text" class="input-field" id="recNote" placeholder="如：午餐、机票、工资">
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const bookId = parseInt(document.getElementById('recBookId').value);
            const type = document.getElementById('recType').value;
            const amount = parseFloat(document.getElementById('recAmount').value);
            const note = document.getElementById('recNote').value.trim();
            if (!amount || amount <= 0) return;

            this.records.push({
                id: Date.now() + Math.random(),
                bookId, type, amount, note,
                date: Storage.today()
            });

            // 更新账本已花费金额
            const book = this.books.find(b => b.id === bookId);
            if (book) {
                if (type === 'expense') book.spent += amount;
                else book.spent -= amount;
            }

            Storage.set('accountRecords', this.records);
            Storage.set('accountBooks', this.books);
            App.closeModal();
            this.render();
        });
    },

    showAddBookModal() {
        const modal = App.createModal('新建账本', `
            <div class="form-group">
                <label class="form-label">账本名称</label>
                <input type="text" class="input-field" id="bookName" placeholder="如：旅游基金、日常开销">
            </div>
            <div class="form-group">
                <label class="form-label">预算金额</label>
                <input type="number" class="input-field" id="bookBudget" placeholder="0.00" step="0.01">
            </div>
            <div class="form-group">
                <label class="form-label">图标字母</label>
                <input type="text" class="input-field" id="bookIcon" placeholder="如 T" maxlength="2" style="text-transform:uppercase">
            </div>
            <div class="form-group">
                <label class="form-label">颜色分类</label>
                <select class="input-field" id="bookColor">
                    <option value="travel">旅游橙</option>
                    <option value="life">生活蓝</option>
                    <option value="beauty">美妆粉</option>
                    <option value="food">美食黄</option>
                    <option value="shopping">购物绿</option>
                    <option value="other">其他棕</option>
                </select>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const name = document.getElementById('bookName').value.trim();
            const budget = parseFloat(document.getElementById('bookBudget').value) || 0;
            const icon = (document.getElementById('bookIcon').value.trim() || name.charAt(0)).toUpperCase();
            const color = document.getElementById('bookColor').value;
            if (!name) return;

            this.books.push({
                id: Date.now() + Math.random(),
                name, budget, spent: 0, color, icon
            });
            Storage.set('accountBooks', this.books);
            App.closeModal();
            this.render();
        });
    },

    deleteRecord(id) {
        const record = this.records.find(r => String(r.id) === String(id));
        if (record) {
            // 回退账本金额
            const book = this.books.find(b => b.id === record.bookId);
            if (book) {
                if (record.type === 'expense') book.spent -= record.amount;
                else book.spent += record.amount;
            }
        }
        this.records = this.records.filter(r => String(r.id) !== String(id));
        Storage.set('accountRecords', this.records);
        Storage.set('accountBooks', this.books);
        this.render();
    },

    deleteBook(id) {
        this.books = this.books.filter(b => String(b.id) !== String(id));
        this.records = this.records.filter(r => String(r.bookId) !== String(id));
        Storage.set('accountBooks', this.books);
        Storage.set('accountRecords', this.records);
        this.render();
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
