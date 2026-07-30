/**
 * 穿搭搭配模块
 * 模拟小人 + 衣服照片上传 + 围度自定义
 */
const OutfitModule = {
    clothes: {},
    measurements: {},
    savedLooks: [],

    init() {
        this.clothes = Storage.get('outfitClothes', {
            top: [],
            bottom: [],
            shoes: [],
            accessory: []
        });
        this.measurements = Storage.get('outfitMeasurements', {
            height: 165,
            shoulder: 38,
            bust: 86,
            waist: 68,
            hip: 90,
            thigh: 52
        });
        this.savedLooks = Storage.get('outfitLooks', []);
        this.render();
    },

    render() {
        const container = document.getElementById('mainContent');
        const m = this.measurements;

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">穿搭搭配</div>
                        <div class="section-header-subtitle">虚拟试衣 + 围度管理 + 造型保存</div>
                    </div>
                </div>

                <!-- 模拟小人 -->
                <div class="outfit-section">
                    <div class="outfit-model-container">
                        <div class="outfit-model" id="outfitModel">
                            ${this.renderModelSVG()}
                        </div>
                    </div>
                </div>

                <!-- 身体围度设置 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">#</span>
                        身体围度（可自定义）
                        <button class="btn btn-outline btn-sm" id="saveMeasureBtn" style="margin-left:auto">保存</button>
                    </div>
                    <div class="outfit-measurements">
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">身高</span>
                            <input type="number" class="outfit-measurement-input" id="mHeight" value="${m.height}" data-key="height">
                        </div>
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">肩宽</span>
                            <input type="number" class="outfit-measurement-input" id="mShoulder" value="${m.shoulder}" data-key="shoulder">
                        </div>
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">胸围</span>
                            <input type="number" class="outfit-measurement-input" id="mBust" value="${m.bust}" data-key="bust">
                        </div>
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">腰围</span>
                            <input type="number" class="outfit-measurement-input" id="mWaist" value="${m.waist}" data-key="waist">
                        </div>
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">臀围</span>
                            <input type="number" class="outfit-measurement-input" id="mHip" value="${m.hip}" data-key="hip">
                        </div>
                        <div class="outfit-measurement-item">
                            <span class="outfit-measurement-label">大腿</span>
                            <input type="number" class="outfit-measurement-input" id="mThigh" value="${m.thigh}" data-key="thigh">
                        </div>
                    </div>
                </div>

                <!-- 衣物上传区 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">+</span>
                        我的衣橱
                    </div>

                    <div style="margin-bottom:16px">
                        <div class="outfit-section-title">上衣</div>
                        <div class="outfit-upload-grid" id="topGrid"></div>
                    </div>

                    <div style="margin-bottom:16px">
                        <div class="outfit-section-title">下装</div>
                        <div class="outfit-upload-grid" id="bottomGrid"></div>
                    </div>

                    <div style="margin-bottom:16px">
                        <div class="outfit-section-title">鞋子</div>
                        <div class="outfit-upload-grid" id="shoesGrid"></div>
                    </div>

                    <div>
                        <div class="outfit-section-title">配饰</div>
                        <div class="outfit-upload-grid" id="accessoryGrid"></div>
                    </div>
                </div>

                <!-- 保存的造型 -->
                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">*</span>
                        保存的造型
                        <button class="btn btn-primary btn-sm" id="saveLookBtn" style="margin-left:auto">保存当前搭配</button>
                    </div>
                    <div class="outfit-saved-looks" id="savedLooks"></div>
                </div>
            </div>
        `;

        this.renderClothesGrid();
        this.renderSavedLooks();
        this.bindEvents();
    },

    renderModelSVG() {
        const m = this.measurements;
        // 基于围度计算身体比例（更拟人化）
        const cx = 70; // 中心X
        const shoulderW = Math.max(30, Math.min(56, m.shoulder * 1.15));
        const bustW = Math.max(26, Math.min(48, m.bust * 0.48));
        const waistW = Math.max(22, Math.min(40, m.waist * 0.46));
        const hipW = Math.max(28, Math.min(52, m.hip * 0.52));
        const thighW = Math.max(14, Math.min(28, m.thigh * 0.4));

        return `
            <svg viewBox="0 0 140 340" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
                <defs>
                    <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stop-color="#FFE4C4"/>
                        <stop offset="100%" stop-color="#F5D5A8"/>
                    </linearGradient>
                    <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#85C1E9" stop-opacity="0.8"/>
                        <stop offset="100%" stop-color="#5DADE2" stop-opacity="0.6"/>
                    </linearGradient>
                    <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#3D2817"/>
                        <stop offset="100%" stop-color="#5D3A1E"/>
                    </linearGradient>
                </defs>

                <!-- 头发后部 -->
                <ellipse cx="${cx}" cy="32" rx="20" ry="22" fill="url(#hairGrad)"/>
                <!-- 脸 -->
                <ellipse cx="${cx}" cy="35" rx="17" ry="20" fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 头发前部刘海 -->
                <path d="M ${cx-18} 22 Q ${cx-10} 12 ${cx} 14 Q ${cx+10} 12 ${cx+18} 22 Q ${cx+14} 18 ${cx+8} 20 Q ${cx} 16 ${cx-8} 20 Q ${cx-14} 18 ${cx-18} 22 Z" fill="url(#hairGrad)"/>
                <!-- 头发侧边 -->
                <path d="M ${cx-19} 28 Q ${cx-22} 45 ${cx-16} 55 L ${cx-14} 55 Q ${cx-18} 45 ${cx-16} 30 Z" fill="url(#hairGrad)"/>
                <path d="M ${cx+19} 28 Q ${cx+22} 45 ${cx+16} 55 L ${cx+14} 55 Q ${cx+18} 45 ${cx+16} 30 Z" fill="url(#hairGrad)"/>
                <!-- 眼睛 -->
                <ellipse cx="${cx-6}" cy="36" rx="2.5" ry="3" fill="#333"/>
                <ellipse cx="${cx+6}" cy="36" rx="2.5" ry="3" fill="#333"/>
                <!-- 眼睛高光 -->
                <circle cx="${cx-5.5}" cy="35" r="0.8" fill="white"/>
                <circle cx="${cx+6.5}" cy="35" r="0.8" fill="white"/>
                <!-- 眉毛 -->
                <path d="M ${cx-9} 31 Q ${cx-6} 29 ${cx-3} 31" stroke="#5D3A1E" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                <path d="M ${cx+3} 31 Q ${cx+6} 29 ${cx+9} 31" stroke="#5D3A1E" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                <!-- 鼻子 -->
                <path d="M ${cx-1} 40 Q ${cx} 42 ${cx+1} 40" stroke="#D4A96A" stroke-width="0.8" fill="none"/>
                <!-- 嘴 -->
                <path d="M ${cx-4} 45 Q ${cx} 48 ${cx+4} 45" stroke="#E74C3C" stroke-width="1.2" fill="#FFB6C1" fill-opacity="0.5" stroke-linecap="round"/>
                <!-- 腮红 -->
                <circle cx="${cx-12}" cy="42" r="3.5" fill="#FFB6C1" opacity="0.4"/>
                <circle cx="${cx+12}" cy="42" r="3.5" fill="#FFB6C1" opacity="0.4"/>

                <!-- 脖子 -->
                <path d="M ${cx-5} 53 L ${cx-5} 60 L ${cx+5} 60 L ${cx+5} 53 Z" fill="url(#skinGrad)"/>
                <!-- 锁骨 -->
                <path d="M ${cx-12} 62 Q ${cx-6} 64 ${cx} 62 Q ${cx+6} 64 ${cx+12} 62" stroke="#D4A96A" stroke-width="0.8" fill="none" opacity="0.5"/>

                <!-- 上半身（肩→胸→腰） -->
                <path d="M ${cx - shoulderW/2} 64
                         Q ${cx - shoulderW/2 - 3} 68 ${cx - bustW/2} 92
                         Q ${cx - waistW/2} 115 ${cx - waistW/2} 135
                         L ${cx + waistW/2} 135
                         Q ${cx + waistW/2} 115 ${cx + bustW/2} 92
                         Q ${cx + shoulderW/2 + 3} 68 ${cx + shoulderW/2} 64 Z"
                      fill="url(#bodyGrad)" stroke="#5DADE2" stroke-width="1.2"/>
                <!-- 胸围标注线 -->
                <line x1="${cx - bustW/2 - 6}" y1="92" x2="${cx + bustW/2 + 6}" y2="92"
                      stroke="#E74C3C" stroke-width="0.8" stroke-dasharray="2,2" opacity="0.4"/>
                <!-- 腰围标注线 -->
                <line x1="${cx - waistW/2 - 6}" y1="135" x2="${cx + waistW/2 + 6}" y2="135"
                      stroke="#E74C3C" stroke-width="0.8" stroke-dasharray="2,2" opacity="0.4"/>

                <!-- 臀部 -->
                <path d="M ${cx - waistW/2} 135
                         Q ${cx - hipW/2 - 2} 150 ${cx - hipW/2} 165
                         L ${cx + hipW/2} 165
                         Q ${cx + hipW/2 + 2} 150 ${cx + waistW/2} 135 Z"
                      fill="url(#bodyGrad)" stroke="#5DADE2" stroke-width="1.2"/>

                <!-- 左腿（带膝盖） -->
                <path d="M ${cx - hipW/4 - 3} 165
                         Q ${cx - hipW/4 - 4} 220 ${cx - hipW/4 - 2} 275
                         L ${cx - hipW/4 + 4} 275
                         Q ${cx - hipW/4 + 2} 220 ${cx - hipW/4 + 3} 165 Z"
                      fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 左膝盖 -->
                <ellipse cx="${cx - hipW/4}" cy="220" rx="4" ry="3" fill="#F5D5A8" opacity="0.6"/>

                <!-- 右腿 -->
                <path d="M ${cx + hipW/4 + 3} 165
                         Q ${cx + hipW/4 + 4} 220 ${cx + hipW/4 + 2} 275
                         L ${cx + hipW/4 - 4} 275
                         Q ${cx + hipW/4 - 2} 220 ${cx + hipW/4 - 3} 165 Z"
                      fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 右膝盖 -->
                <ellipse cx="${cx + hipW/4}" cy="220" rx="4" ry="3" fill="#F5D5A8" opacity="0.6"/>

                <!-- 左脚 -->
                <ellipse cx="${cx - hipW/4 + 1}" cy="280" rx="6" ry="3" fill="#F5D5A8" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 右脚 -->
                <ellipse cx="${cx + hipW/4 - 1}" cy="280" rx="6" ry="3" fill="#F5D5A8" stroke="#D4A96A" stroke-width="0.8"/>

                <!-- 左臂（带手肘） -->
                <path d="M ${cx - shoulderW/2} 66
                         Q ${cx - shoulderW/2 - 10} 90 ${cx - shoulderW/2 - 8} 130
                         Q ${cx - shoulderW/2 - 6} 145 ${cx - shoulderW/2 - 3} 148
                         L ${cx - shoulderW/2 + 1} 146
                         Q ${cx - shoulderW/2 - 1} 130 ${cx - shoulderW/2 - 3} 95
                         Q ${cx - shoulderW/2 - 1} 80 ${cx - shoulderW/2 + 2} 68 Z"
                      fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 左手 -->
                <circle cx="${cx - shoulderW/2 - 1}" cy="150" r="3.5" fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>

                <!-- 右臂 -->
                <path d="M ${cx + shoulderW/2} 66
                         Q ${cx + shoulderW/2 + 10} 90 ${cx + shoulderW/2 + 8} 130
                         Q ${cx + shoulderW/2 + 6} 145 ${cx + shoulderW/2 + 3} 148
                         L ${cx + shoulderW/2 - 1} 146
                         Q ${cx + shoulderW/2 + 1} 130 ${cx + shoulderW/2 + 3} 95
                         Q ${cx + shoulderW/2 + 1} 80 ${cx + shoulderW/2 - 2} 68 Z"
                      fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>
                <!-- 右手 -->
                <circle cx="${cx + shoulderW/2 + 1}" cy="150" r="3.5" fill="url(#skinGrad)" stroke="#D4A96A" stroke-width="0.8"/>

                <!-- 围度数值标注 -->
                <text x="102" y="73" font-size="7" fill="#7F8C8D">肩 ${m.shoulder}</text>
                <text x="102" y="95" font-size="7" fill="#7F8C8D">胸 ${m.bust}</text>
                <text x="102" y="138" font-size="7" fill="#7F8C8D">腰 ${m.waist}</text>
                <text x="102" y="168" font-size="7" fill="#7F8C8D">臀 ${m.hip}</text>
            </svg>
        `;
    },

    renderClothesGrid() {
        const categories = [
            { key: 'top', label: '上衣', grid: 'topGrid' },
            { key: 'bottom', label: '下装', grid: 'bottomGrid' },
            { key: 'shoes', label: '鞋子', grid: 'shoesGrid' },
            { key: 'accessory', label: '配饰', grid: 'accessoryGrid' }
        ];

        categories.forEach(cat => {
            const grid = document.getElementById(cat.grid);
            if (!grid) return;

            const items = this.clothes[cat.key] || [];
            let html = items.map((item, idx) => `
                <div class="outfit-upload-item" style="border-style:solid">
                    <img src="${item.image}" alt="${item.name}">
                    <button class="outfit-delete" data-cat="${cat.key}" data-idx="${idx}">✕</button>
                </div>
            `).join('');

            html += `
                <div class="outfit-upload-item upload-trigger" data-cat="${cat.key}">
                    <span class="outfit-upload-placeholder">+</span>
                    <span class="outfit-upload-label">添加${cat.label}</span>
                </div>
            `;

            grid.innerHTML = html;
        });
    },

    renderSavedLooks() {
        const container = document.getElementById('savedLooks');
        if (!container) return;

        if (this.savedLooks.length === 0) {
            container.innerHTML = `<div class="empty-state" style="grid-column:span 2;padding:20px"><div class="empty-state-text">还没有保存的造型</div></div>`;
            return;
        }

        container.innerHTML = this.savedLooks.slice(-4).reverse().map(look => {
            const images = [];
            if (look.top) images.push(look.top);
            if (look.bottom) images.push(look.bottom);
            if (look.shoes) images.push(look.shoes);
            if (look.accessory) images.push(look.accessory);

            return `
                <div class="outfit-look-card">
                    <div class="outfit-look-images">
                        ${images.length > 0 ? images.map(img => `<img src="${img}" alt="">`).join('') : '<div style="width:100%;height:100%;background:var(--bg-page);display:flex;align-items:center;justify-content:center;font-size:24px">👗</div>'}
                    </div>
                    <div class="outfit-look-info">
                        <div class="outfit-look-name">${this.escapeHtml(look.name)}</div>
                        <div class="outfit-look-date">${Storage.formatDate(look.date)}</div>
                    </div>
                </div>
            `;
        }).join('');
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        // 上传触发
        container.querySelectorAll('.upload-trigger').forEach(el => {
            el.addEventListener('click', () => {
                const cat = el.dataset.cat;
                this.showUploadInput(cat);
            });
        });

        // 删除衣物
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('outfit-delete')) {
                const cat = e.target.dataset.cat;
                const idx = parseInt(e.target.dataset.idx);
                this.clothes[cat].splice(idx, 1);
                Storage.set('outfitClothes', this.clothes);
                this.renderClothesGrid();
            }
        });

        // 保存围度
        const saveMeasureBtn = document.getElementById('saveMeasureBtn');
        if (saveMeasureBtn) {
            saveMeasureBtn.addEventListener('click', () => {
                container.querySelectorAll('.outfit-measurement-input').forEach(input => {
                    const key = input.dataset.key;
                    this.measurements[key] = parseFloat(input.value) || this.measurements[key];
                });
                Storage.set('outfitMeasurements', this.measurements);
                // 更新小人
                document.getElementById('outfitModel').innerHTML = this.renderModelSVG();
                App.showToast('围度已保存');
            });
        }

        // 保存造型
        const saveLookBtn = document.getElementById('saveLookBtn');
        if (saveLookBtn) {
            saveLookBtn.addEventListener('click', () => this.showSaveLookModal());
        }
    },

    showUploadInput(category) {
        // 创建隐藏的文件输入
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                if (!this.clothes[category]) this.clothes[category] = [];
                this.clothes[category].push({
                    name: file.name,
                    image: event.target.result
                });
                Storage.set('outfitClothes', this.clothes);
                this.renderClothesGrid();
            };
            reader.readAsDataURL(file);
        });

        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
    },

    showSaveLookModal() {
        const topItems = this.clothes.top || [];
        const bottomItems = this.clothes.bottom || [];
        const shoesItems = this.clothes.shoes || [];
        const accItems = this.clothes.accessory || [];

        const modal = App.createModal('保存穿搭造型', `
            <div class="form-group">
                <label class="form-label">造型名称</label>
                <input type="text" class="input-field" id="lookName" placeholder="如：周末休闲风">
            </div>
            <div class="form-group">
                <label class="form-label">选择上衣</label>
                <select class="input-field" id="lookTop">
                    <option value="">不选</option>
                    ${topItems.map((item, idx) => `<option value="${item.image}">${item.name || '上衣' + (idx+1)}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">选择下装</label>
                <select class="input-field" id="lookBottom">
                    <option value="">不选</option>
                    ${bottomItems.map((item, idx) => `<option value="${item.image}">${item.name || '下装' + (idx+1)}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">选择鞋子</label>
                <select class="input-field" id="lookShoes">
                    <option value="">不选</option>
                    ${shoesItems.map((item, idx) => `<option value="${item.image}">${item.name || '鞋子' + (idx+1)}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">选择配饰</label>
                <select class="input-field" id="lookAccessory">
                    <option value="">不选</option>
                    ${accItems.map((item, idx) => `<option value="${item.image}">${item.name || '配饰' + (idx+1)}</option>`).join('')}
                </select>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const name = document.getElementById('lookName').value.trim() || '未命名造型';
            this.savedLooks.push({
                id: Date.now() + Math.random(),
                name,
                date: Storage.today(),
                top: document.getElementById('lookTop').value,
                bottom: document.getElementById('lookBottom').value,
                shoes: document.getElementById('lookShoes').value,
                accessory: document.getElementById('lookAccessory').value
            });
            Storage.set('outfitLooks', this.savedLooks);
            App.closeModal();
            this.renderSavedLooks();
        });
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
