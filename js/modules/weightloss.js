/**
 * 减重任务模块
 * 记录身体维度和每日运动
 */
const WeightLossModule = {
    measurements: [],
    exercises: [],

    init() {
        this.measurements = Storage.get('measurements', []);
        this.exercises = Storage.get('exercises', []);
        if (this.measurements.length === 0) {
            this.loadDefaultMeasurements();
        }
        if (this.exercises.length === 0) {
            this.loadDefaultExercises();
        }
        this.render();
    },

    loadDefaultMeasurements() {
        const defaults = {
            weight: 0,
            bodyFat: 0,
            waist: 0,
            chest: 0,
            hip: 0,
            thigh: 0,
            arm: 0
        };
        this.measurements.push({
            date: Storage.today(),
            ...defaults
        });
        Storage.set('measurements', this.measurements);
    },

    loadDefaultExercises() {
        const defaults = [
            { id: Date.now() + Math.random(), type: '🏃', name: '慢跑', duration: '30分钟', calories: 280, date: Storage.today() },
            { id: Date.now() + Math.random() + 1, type: '🧘', name: '瑜伽', duration: '20分钟', calories: 120, date: Storage.today() }
        ];
        this.exercises = defaults;
        Storage.set('exercises', this.exercises);
    },

    render() {
        const container = document.getElementById('mainContent');
        const latest = this.measurements[this.measurements.length - 1] || {};
        const todayExercises = this.exercises.filter(e => e.date === Storage.today());
        const totalCal = todayExercises.reduce((sum, e) => sum + (e.calories || 0), 0);
        const prev = this.measurements.length > 1 ? this.measurements[this.measurements.length - 2] : null;
        const weightChange = prev && latest.weight && prev.weight ? (latest.weight - prev.weight).toFixed(1) : 0;

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">减重任务</div>
                        <div class="section-header-subtitle">身体围度记录 + 每日运动追踪</div>
                    </div>
                </div>

                <!-- 体重摘要 -->
                <div class="weight-summary">
                    <div class="weight-summary-card">
                        <div class="weight-summary-label">当前体重</div>
                        <div class="weight-summary-value">${latest.weight || '--'}<span class="weight-summary-unit"> kg</span></div>
                        ${weightChange != 0 ? `<div class="weight-summary-change ${weightChange < 0 ? 'change-down' : 'change-up'}">${weightChange < 0 ? '↓' : '↑'} ${Math.abs(weightChange)} kg</div>` : ''}
                    </div>
                    <div class="weight-summary-card">
                        <div class="weight-summary-label">今日消耗</div>
                        <div class="weight-summary-value">${totalCal}<span class="weight-summary-unit"> kcal</span></div>
                        <div class="weight-summary-change">${todayExercises.length} 项运动</div>
                    </div>
                </div>

                <!-- 体重趋势图 -->
                <div class="weight-chart-container">
                    <div class="card-title">
                        <span class="card-title-icon">~</span>
                        体重趋势
                    </div>
                    <canvas class="weight-chart" id="weightChart"></canvas>
                </div>

                <!-- 身体围度 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">#</span>
                        身体围度
                        <button class="btn btn-outline btn-sm" id="updateMeasurementBtn" style="margin-left:auto">更新数据</button>
                    </div>
                    <div class="measurement-list">
                        <div class="measurement-item">
                            <span class="measurement-label">体重</span>
                            <span class="measurement-value">${latest.weight || '--'} kg</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">体脂率</span>
                            <span class="measurement-value">${latest.bodyFat || '--'}%</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">腰围</span>
                            <span class="measurement-value">${latest.waist || '--'} cm</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">胸围</span>
                            <span class="measurement-value">${latest.chest || '--'} cm</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">臀围</span>
                            <span class="measurement-value">${latest.hip || '--'} cm</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">大腿</span>
                            <span class="measurement-value">${latest.thigh || '--'} cm</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">手臂</span>
                            <span class="measurement-value">${latest.arm || '--'} cm</span>
                        </div>
                        <div class="measurement-item">
                            <span class="measurement-label">记录日</span>
                            <span class="measurement-value" style="font-size:12px">${Storage.formatDate(latest.date || Storage.today())}</span>
                        </div>
                    </div>
                </div>

                <!-- 今日运动 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">$</span>
                        今日运动
                        <button class="btn btn-primary btn-sm" id="addExerciseBtn" style="margin-left:auto">+ 添加</button>
                    </div>
                    <div class="exercise-list" id="exerciseList"></div>
                </div>
            </div>
        `;

        this.renderExercises();
        this.renderChart();
        this.bindEvents();
    },

    renderExercises() {
        const listEl = document.getElementById('exerciseList');
        const today = Storage.today();
        const todayExercises = this.exercises.filter(e => e.date === today);

        if (todayExercises.length === 0) {
            listEl.innerHTML = `<div class="empty-state" style="padding:20px"><div class="empty-state-text">今天还没有运动记录</div></div>`;
            return;
        }

        listEl.innerHTML = todayExercises.map(e => `
            <div class="exercise-item">
                <span class="exercise-icon">${e.type}</span>
                <div class="exercise-info">
                    <div class="exercise-name">${e.name}</div>
                    <div class="exercise-detail">${e.duration}</div>
                </div>
                <span class="exercise-cal">${e.calories} kcal</span>
                <button class="exercise-delete" data-id="${e.id}">✕</button>
            </div>
        `).join('');
    },

    renderChart() {
        const canvas = document.getElementById('weightChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.offsetWidth;
        const h = 200;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.scale(dpr, dpr);

        // 获取有体重的记录
        const weightData = this.measurements.filter(m => m.weight > 0);

        if (weightData.length === 0) {
            ctx.fillStyle = '#BDC3C7';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('暂无体重数据', w / 2, h / 2);
            return;
        }

        // 最近10条
        const data = weightData.slice(-10);
        const weights = data.map(d => d.weight);
        const maxW = Math.max(...weights) + 2;
        const minW = Math.max(0, Math.min(...weights) - 2);
        const range = maxW - minW || 1;

        const padding = 30;
        const chartW = w - padding * 2;
        const chartH = h - padding * 2;

        // 绘制背景网格
        ctx.strokeStyle = '#E8ECEF';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(w - padding, y);
            ctx.stroke();
        }

        // 绘制折线
        const points = data.map((d, i) => {
            const x = padding + (chartW / Math.max(data.length - 1, 1)) * i;
            const y = padding + chartH - ((d.weight - minW) / range) * chartH;
            return { x, y, val: d.weight, date: d.date };
        });

        // 填充区域
        ctx.beginPath();
        ctx.moveTo(points[0].x, padding + chartH);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(points[points.length - 1].x, padding + chartH);
        ctx.closePath();
        const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartH);
        gradient.addColorStop(0, 'rgba(93, 173, 226, 0.3)');
        gradient.addColorStop(1, 'rgba(93, 173, 226, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();

        // 折线
        ctx.strokeStyle = '#5DADE2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        points.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        // 点
        points.forEach(p => {
            ctx.fillStyle = '#5DADE2';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // 标签
        ctx.fillStyle = '#7F8C8D';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(maxW.toFixed(1) + 'kg', 4, padding + 4);
        ctx.fillText(minW.toFixed(1) + 'kg', 4, padding + chartH);
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        // 更新围度
        const updateBtn = document.getElementById('updateMeasurementBtn');
        if (updateBtn) {
            updateBtn.addEventListener('click', () => this.showMeasurementModal());
        }

        // 添加运动
        const addExerciseBtn = document.getElementById('addExerciseBtn');
        if (addExerciseBtn) {
            addExerciseBtn.addEventListener('click', () => this.showExerciseModal());
        }

        // 删除运动
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('exercise-delete')) {
                const id = e.target.dataset.id;
                this.exercises = this.exercises.filter(ex => String(ex.id) !== String(id));
                Storage.set('exercises', this.exercises);
                this.render();
            }
        });
    },

    showMeasurementModal() {
        const latest = this.measurements[this.measurements.length - 1] || {};
        const modal = App.createModal('更新身体围度', `
            <div class="form-group">
                <label class="form-label">记录日期</label>
                <input type="date" class="input-field" id="mDate" value="${Storage.today()}">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">体重</label>
                    <input type="number" class="input-field" id="mWeight" placeholder="kg" step="0.1" value="${latest.weight || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">体脂率</label>
                    <input type="number" class="input-field" id="mBodyFat" placeholder="%" step="0.1" value="${latest.bodyFat || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">腰围</label>
                    <input type="number" class="input-field" id="mWaist" placeholder="cm" step="0.1" value="${latest.waist || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">胸围</label>
                    <input type="number" class="input-field" id="mChest" placeholder="cm" step="0.1" value="${latest.chest || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">臀围</label>
                    <input type="number" class="input-field" id="mHip" placeholder="cm" step="0.1" value="${latest.hip || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">大腿围</label>
                    <input type="number" class="input-field" id="mThigh" placeholder="cm" step="0.1" value="${latest.thigh || ''}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">手臂围</label>
                <input type="number" class="input-field" id="mArm" placeholder="cm" step="0.1" value="${latest.arm || ''}">
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            this.measurements.push({
                date: document.getElementById('mDate').value || Storage.today(),
                weight: parseFloat(document.getElementById('mWeight').value) || 0,
                bodyFat: parseFloat(document.getElementById('mBodyFat').value) || 0,
                waist: parseFloat(document.getElementById('mWaist').value) || 0,
                chest: parseFloat(document.getElementById('mChest').value) || 0,
                hip: parseFloat(document.getElementById('mHip').value) || 0,
                thigh: parseFloat(document.getElementById('mThigh').value) || 0,
                arm: parseFloat(document.getElementById('mArm').value) || 0
            });
            Storage.set('measurements', this.measurements);
            App.closeModal();
            this.render();
        });
    },

    showExerciseModal() {
        const modal = App.createModal('添加运动记录', `
            <div class="form-group">
                <label class="form-label">运动类型</label>
                <select class="input-field" id="exType">
                    <option value="🏃">🏃 慢跑</option>
                    <option value="🚶">🚶 快走</option>
                    <option value="🧘">🧘 瑜伽</option>
                    <option value="💪">💪 力量训练</option>
                    <option value="🚴">🚴 骑行</option>
                    <option value="🏊">🏊 游泳</option>
                    <option value="💃">💃 舞蹈</option>
                    <option value="🤸">🤸 拉伸</option>
                    <option value="⛹️">⛹️ 球类</option>
                    <option value="🏠">🏠 室内健身</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">运动名称</label>
                <input type="text" class="input-field" id="exName" placeholder="如：晨跑、HIIT训练">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">时长（分钟）</label>
                    <input type="number" class="input-field" id="exDuration" placeholder="30">
                </div>
                <div class="form-group">
                    <label class="form-label">消耗热量</label>
                    <input type="number" class="input-field" id="exCalories" placeholder="kcal">
                </div>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const type = document.getElementById('exType').value;
            const name = document.getElementById('exName').value.trim();
            if (!name) return;

            this.exercises.push({
                id: Date.now() + Math.random(),
                type, name,
                duration: (document.getElementById('exDuration').value || 0) + '分钟',
                calories: parseInt(document.getElementById('exCalories').value) || 0,
                date: Storage.today()
            });
            Storage.set('exercises', this.exercises);
            App.closeModal();
            this.render();
        });
    }
};
