/**
 * 每日待办模块
 */
const TodoModule = {
    todos: [],

    init() {
        this.todos = Storage.get('todos', []);
        // 如果当天还没有待办，加载默认模板
        const todayTodos = this.todos.filter(t => t.date === Storage.today());
        if (todayTodos.length === 0) {
            this.loadDefaultTodos();
        }
        this.render();
        this.bindEvents();
    },

    loadDefaultTodos() {
        const defaults = [
            { text: '发布一条小红书内容', done: false },
            { text: '收集3个灵感选题', done: false },
            { text: '拆解1条爆款视频', done: false },
            { text: '英语学习15分钟', done: false },
            { text: '运动30分钟', done: false },
            { text: '复盘今日发布内容数据', done: false }
        ];
        defaults.forEach(d => {
            this.todos.push({
                id: Date.now() + Math.random(),
                text: d.text,
                done: d.done,
                date: Storage.today(),
                createdAt: Date.now()
            });
        });
        Storage.set('todos', this.todos);
    },

    render() {
        const container = document.getElementById('mainContent');
        const today = Storage.today();
        const todayTodos = this.todos.filter(t => t.date === today);
        const completed = todayTodos.filter(t => t.done).length;
        const total = todayTodos.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        container.innerHTML = `
            <div class="module-section active" id="todoSection">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">每日待办</div>
                        <div class="section-header-subtitle">${Storage.formatDate(today)} ${Storage.getWeek()}</div>
                    </div>
                    <div class="badge badge-primary" style="font-size:12px;padding:4px 12px">${completed}/${total}</div>
                </div>

                <div class="todo-stats">
                    <span>已完成 <strong>${completed}</strong> 项</span>
                    <span>待完成 <strong>${total - completed}</strong> 项</span>
                </div>

                <div class="todo-filter">
                    <button class="todo-filter-btn active" data-filter="today">今日</button>
                    <button class="todo-filter-btn" data-filter="completed">已完成</button>
                    <button class="todo-filter-btn" data-filter="all">全部</button>
                </div>

                <div id="todoList"></div>

                <div class="todo-add-bar">
                    <input type="text" class="input-field" id="todoInput" placeholder="添加新任务..." maxlength="100">
                    <button class="btn btn-primary btn-sm" id="todoAddBtn">添加</button>
                </div>
            </div>
        `;

        this.renderTodoList('today');
        this.updateProgress();
    },

    renderTodoList(filter = 'today') {
        const listEl = document.getElementById('todoList');
        const today = Storage.today();
        let items = [];

        if (filter === 'today') {
            items = this.todos.filter(t => t.date === today);
        } else if (filter === 'completed') {
            items = this.todos.filter(t => t.done);
        } else {
            items = this.todos;
        }

        if (items.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">暂无任务，快来添加吧！</div>
                </div>
            `;
            return;
        }

        listEl.innerHTML = items.map(item => `
            <div class="todo-item ${item.done ? 'completed' : ''}">
                <div class="todo-checkbox ${item.done ? 'checked' : ''}" data-id="${item.id}">
                    ${item.done ? '✓' : ''}
                </div>
                <span class="todo-text">${this.escapeHtml(item.text)}</span>
                <button class="todo-delete" data-id="${item.id}">✕</button>
            </div>
        `).join('');
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        // 添加任务
        const addBtn = document.getElementById('todoAddBtn');
        const input = document.getElementById('todoInput');

        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTodo());
        }
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.addTodo();
            });
        }

        // 任务操作（勾选/删除）
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('todo-checkbox')) {
                const id = e.target.dataset.id;
                this.toggleTodo(id);
            }
            if (e.target.classList.contains('todo-delete')) {
                const id = e.target.dataset.id;
                this.deleteTodo(id);
            }
        });

        // 筛选
        container.querySelectorAll('.todo-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.todo-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderTodoList(btn.dataset.filter);
            });
        });
    },

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();
        if (!text) return;

        this.todos.push({
            id: Date.now() + Math.random(),
            text: text,
            done: false,
            date: Storage.today(),
            createdAt: Date.now()
        });
        Storage.set('todos', this.todos);
        input.value = '';

        // 获取当前筛选状态
        const activeFilter = document.querySelector('.todo-filter-btn.active');
        const filter = activeFilter ? activeFilter.dataset.filter : 'today';
        this.renderTodoList(filter);

        // 更新统计
        this.updateStats();
        this.updateProgress();
    },

    toggleTodo(id) {
        const todo = this.todos.find(t => String(t.id) === String(id));
        if (todo) {
            todo.done = !todo.done;
            Storage.set('todos', this.todos);
            const activeFilter = document.querySelector('.todo-filter-btn.active');
            this.renderTodoList(activeFilter ? activeFilter.dataset.filter : 'today');
            this.updateStats();
            this.updateProgress();
        }
    },

    deleteTodo(id) {
        this.todos = this.todos.filter(t => String(t.id) !== String(id));
        Storage.set('todos', this.todos);
        const activeFilter = document.querySelector('.todo-filter-btn.active');
        this.renderTodoList(activeFilter ? activeFilter.dataset.filter : 'today');
        this.updateStats();
        this.updateProgress();
    },

    updateStats() {
        const today = Storage.today();
        const todayTodos = this.todos.filter(t => t.date === today);
        const completed = todayTodos.filter(t => t.done).length;
        const total = todayTodos.length;

        const statsEl = document.querySelector('.todo-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <span>已完成 <strong>${completed}</strong> 项</span>
                <span>待完成 <strong>${total - completed}</strong> 项</span>
            `;
        }

        const badge = document.querySelector('.badge.badge-primary');
        if (badge) {
            badge.textContent = `${completed}/${total}`;
        }
    },

    updateProgress() {
        const today = Storage.today();
        const todayTodos = this.todos.filter(t => t.date === today);
        const completed = todayTodos.filter(t => t.done).length;
        const total = todayTodos.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        const progressBar = document.getElementById('todayProgress');
        const progressText = document.getElementById('progressText');
        if (progressBar) progressBar.style.width = percent + '%';
        if (progressText) progressText.textContent = percent + '%';
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};
