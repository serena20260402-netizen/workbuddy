/**
 * 爆款视频热点拆析模块
 * 针对小红书爆款进行拆解，适配 vlog/plog 和社工考研两个账号
 */
const TrendingModule = {
    trendingData: [],

    init() {
        this.trendingData = Storage.get('trending', []);
        if (this.trendingData.length === 0) {
            this.loadDefaultData();
        }
        this.render();
    },

    loadDefaultData() {
        const defaults = [
            {
                id: Date.now() + Math.random(),
                title: '考研人的一天 | 5点起床挑战连续学习12小时',
                account: '考研日记本',
                platform: '小红书',
                likes: '12.3w',
                comments: '3.2k',
                collects: '8.9w',
                thumb: '📚',
                date: Storage.today(),
                analysis: [
                    '标题钩子：5点起床+12小时学习=极端反差制造好奇',
                    '封面风格：暖色调台灯+手写日历，营造沉浸感',
                    '节奏控制：每3-5分钟插入一个"卡点"（困了/到饭点/完成任务）',
                    '情绪线：从"挣扎"到"坚持"到"成就感"的弧形叙事'
                ],
                adapt: '【vlog改编】改成"社工考研人的一天"，同样用5点起床做钩子，但加入社工专业相关元素：社会工作伦理案例分析、社区调研实地记录、个案工作模拟等，让垂直受众更有代入感。结尾加"社工考研人不容易，但我们在路上"共情收尾。',
                review: '上次发的"学习日常"播放量只有500+，问题在于：①开头没有足够强的钩子，进入正题太慢；②缺少卡点，节奏平淡；③没有明确的目标挑战感。优化方向：开头前3秒抛出"挑战"概念，加入计时器/进度条等视觉元素。'
            },
            {
                id: Date.now() + Math.random() + 1,
                title: '我的极简笔记法｜用1页纸搞定一整章知识点',
                account: '小鹿学习笔记',
                platform: '小红书',
                likes: '8.7w',
                comments: '1.5k',
                collects: '15.2w',
                thumb: '✏️',
                date: Storage.today(),
                analysis: [
                    '标题公式：极简+具体数量+效果承诺',
                    '封面：手写笔记实拍+标注关键词，视觉清晰',
                    '内容结构：问题引入→方法拆解（3步）→前后对比',
                    '互动引导：评论区附完整笔记模板，引导收藏'
                ],
                adapt: '【plog改编】社工考研版"极简笔记法"：用1页纸梳理社会工作理论流派（弗洛伊德/埃里克森/皮亚杰），每页用不同色系区分理论，拍照做Plog，搭配"这样记笔记社工理论不搞混"标题。',
                review: '上次发布的笔记分享Plog互动率低。原因：①照片构图不够整齐，文字标注太密；②没有给出可复制的模板。优化：统一拍照角度和滤镜，用Canva做标注模板，结尾引导评论"扣1送模板"。'
            },
            {
                id: Date.now() + Math.random() + 2,
                title: '社会工作考研｜3分钟搞懂个案工作流程',
                account: '社工学姐',
                platform: '小红书',
                likes: '6.5w',
                comments: '980',
                collects: '12.1w',
                thumb: '🎓',
                date: Storage.today(),
                analysis: [
                    '标题精准：3分钟+个案工作流程=低门槛+高信息量',
                    '内容形式：口播+PPT动画，节奏快不拖沓',
                    '知识拆解：接案→预估→计划→介入→评估→结案，6步清晰',
                    '钩子设计：开头用"考研必考5分大题"制造紧迫感'
                ],
                adapt: '【社工考研账号】直接参考此结构做"小组工作四大模式"拆解：社会目标模式/互惠模式/治疗模式/发展性模式。用同样的"3分钟+必考"钩子，PPT动画用蓝色系保持视觉统一。评论区附记忆口诀。',
                review: '上次发的知识类视频完播率只有35%。分析：①前10秒信息密度太低，观众流失；②PPT文字太多，手机端看不清。优化：开头10秒直接给"这题年年考"的钩子，PPT每页不超过20字，字号加大，口播节奏加快。',
                category: 'study'
            },
            {
                id: Date.now() + Math.random() + 3,
                title: '平价粉底液测评｜100元以内挑出王牌',
                account: '小美护肤日记',
                platform: '小红书',
                likes: '15.6w',
                comments: '4.8k',
                collects: '22.1w',
                thumb: '视频',
                date: Storage.today(),
                analysis: [
                    '标题钩子：平价+具体价格+悬念（王牌是谁）',
                    '封面设计：多支粉底液排列+打勾/打叉视觉对比',
                    '测评维度：遮瑕力/持久度/色号/妆感，4维评分卡',
                    '节奏：每款15秒快闪，最后统一对比总结'
                ],
                adapt: '【美妆赛道改编】做"学生党100元以内护肤好物"系列，每期测3款产品用同样的4维评分卡格式。开头用"这3款谁最值得买"制造悬念，结尾附购买链接引导收藏。色号选择贴近大学生肤色。',
                review: '上次发的护肤分享收藏率低。原因：①没有明确价格区间，用户觉得不实用；②缺少前后对比图。优化：标题加上具体价格，封面放素颜→上妆对比图，测评时加手臂试色环节。',
                category: 'beauty'
            },
            {
                id: Date.now() + Math.random() + 4,
                title: '21天瘦腿挑战｜亲测有效！腿围-3cm',
                account: '健身小姐姐',
                platform: '小红书',
                likes: '18.2w',
                comments: '5.3k',
                collects: '28.7w',
                thumb: '视频',
                date: Storage.today(),
                analysis: [
                    '标题公式：天数+动作+效果数据（-3cm）=可量化承诺',
                    '封面：腿围对比图+数字标注，视觉冲击强',
                    '内容：每天3个动作，每个动作30秒，跟练无门槛',
                    '钩子：开头"我原来腿围55cm，现在52cm"真实数据背书'
                ],
                adapt: '【减肥赛道改编】做"社工考研人久坐瘦腿21天"系列，结合考研党久坐痛点。每天3个动作在书桌旁就能做，不需要器械。开头用"考研坐一天腿肿了？跟我练"直击痛点，结尾引导打卡"评论区打卡你的变化"。',
                review: '上次发的运动视频播放量一般。分析：①动作展示太快，跟不上；②没有强调效果数据。优化：每个动作放慢展示3次，标题加具体效果数据（如-3cm），封面用真实对比图。',
                category: 'diet'
            },
            {
                id: Date.now() + Math.random() + 5,
                title: '我的早C晚A护肤流程｜3个月毛孔细腻了',
                account: '成分党小C',
                platform: '小红书',
                likes: '10.4w',
                comments: '2.1k',
                collects: '18.9w',
                thumb: '视频',
                date: Storage.today(),
                analysis: [
                    '标题钩子：早C晚A+时间（3个月）+效果（毛孔细腻）',
                    '封面：护肤步骤排列+产品实拍，清晰直观',
                    '内容结构：早间流程→晚间流程→成分讲解→注意事项',
                    '互动引导：评论区附产品清单链接，引导收藏'
                ],
                adapt: '【美妆赛道改编】做"考研党极简护肤5分钟流程"，针对熬夜备考的皮肤问题。精简到早间3步+晚间3步，每步配产品推荐。开头"考研熬夜烂脸？5分钟拯救"，结尾附学生党平价替代品清单。',
                review: '上次护肤分享互动低。原因：①产品太多太贵，学生党用不起；②没有讲成分。优化：每类产品只推1平价+1进阶，标注核心成分，用"VC""烟酰胺"等关键词提升搜索曝光。',
                category: 'beauty'
            }
        ];
        this.trendingData = defaults;
        Storage.set('trending', this.trendingData);
    },

    render() {
        const container = document.getElementById('mainContent');
        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">爆款视频热点拆析</div>
                        <div class="section-header-subtitle">小红书爆款拆解 + 二创改编 + 复盘优化</div>
                    </div>
                    <button class="btn btn-primary btn-sm" id="trendingAddBtn">+ 新增拆解</button>
                </div>

                <div class="tab-bar">
                    <button class="tab-btn active" data-tab="all">全部</button>
                    <button class="tab-btn" data-tab="vlog">Vlog</button>
                    <button class="tab-btn" data-tab="plog">Plog</button>
                    <button class="tab-btn" data-tab="study">社工考研</button>
                    <button class="tab-btn" data-tab="beauty">美妆</button>
                    <button class="tab-btn" data-tab="diet">减肥</button>
                </div>

                <div id="trendingList"></div>
            </div>
        `;

        this.renderList('all');
        this.bindEvents();
    },

    renderList(filter = 'all') {
        const listEl = document.getElementById('trendingList');
        let items = this.trendingData.sort((a, b) => b.id - a.id);

        if (filter !== 'all') {
            items = items.filter(i => {
                if (!i.category) {
                    // 兼容旧数据：根据 adapt 内容判断
                    if (!i.adapt) return false;
                    return i.adapt.toLowerCase().includes(filter) || i.adapt.includes(filter);
                }
                return i.category === filter;
            });
        }

        if (items.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔥</div>
                    <div class="empty-state-text">还没有拆解记录，快去发现爆款！</div>
                </div>
            `;
            return;
        }

        listEl.innerHTML = items.map(item => `
            <div class="trending-card">
                <div class="trending-header">
                    <div class="trending-thumb">视频</div>
                    <div class="trending-info">
                        <div class="trending-title">${this.escapeHtml(item.title)}</div>
                        <div class="trending-account">@${this.escapeHtml(item.account)}</div>
                        <div class="trending-stats">
                            <span>❤️ ${item.likes}</span>
                            <span>💬 ${item.comments}</span>
                            <span>⭐ ${item.collects}</span>
                        </div>
                    </div>
                </div>

                <div class="trending-analysis">
                    <div class="trending-analysis-title">爆款拆解</div>
                    <ul class="trending-analysis-list">
                        ${item.analysis.map(a => `<li>${this.escapeHtml(a)}</li>`).join('')}
                    </ul>
                </div>

                <div class="trending-adapt">
                    <div class="trending-adapt-title">二创改编方案</div>
                    <div class="trending-adapt-content">${this.escapeHtml(item.adapt)}</div>
                </div>

                <div class="trending-review">
                    <div class="trending-review-title">复盘与优化建议</div>
                    <div class="trending-review-content">${this.escapeHtml(item.review)}</div>
                    <div class="trending-review-suggestion">建议: ${this.getSuggestion(item)}</div>
                </div>

                <div class="inspiration-meta">
                    <span>${Storage.formatDate(item.date)}</span>
                    <button class="todo-delete" data-id="${item.id}" style="width:24px;height:24px;font-size:14px">✕</button>
                </div>
            </div>
        `).join('');
    },

    getSuggestion(item) {
        const suggestions = [
            '下次可以尝试在开头前3秒加入更强钩子，用数字+挑战制造好奇',
            '建议统一封面风格，形成视觉品牌辨识度，提高主页转化率',
            '评论区可以引导"扣1送模板/资料"提升互动率',
            '注意加入CTA引导关注，每条内容结尾固定一句关注引导语',
            '可以做成系列内容，如"社工考研3分钟"固定栏目，培养追更习惯',
            '尝试在内容中加入自己的观点/吐槽，增加人格化标签'
        ];
        return suggestions[Math.floor(Math.random() * suggestions.length)];
    },

    bindEvents() {
        const container = document.getElementById('mainContent');

        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderList(btn.dataset.tab);
            });
        });

        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('todo-delete')) {
                const id = e.target.dataset.id;
                this.deleteItem(id);
            }
        });

        const addBtn = document.getElementById('trendingAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddModal());
        }
    },

    showAddModal() {
        const modal = App.createModal('新增爆款拆解', `
            <div class="form-group">
                <label class="form-label">赛道分类</label>
                <select class="input-field" id="trCategory">
                    <option value="vlog">Vlog</option>
                    <option value="plog">Plog</option>
                    <option value="study">社工考研</option>
                    <option value="beauty">美妆</option>
                    <option value="diet">减肥</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">视频标题</label>
                <input type="text" class="input-field" id="trTitle" placeholder="粘贴爆款视频标题">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">账号名</label>
                    <input type="text" class="input-field" id="trAccount" placeholder="原作者账号">
                </div>
                <div class="form-group">
                    <label class="form-label">点赞数</label>
                    <input type="text" class="input-field" id="trLikes" placeholder="如 5.2w">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">爆款拆解（每行一条）</label>
                <textarea class="input-field" id="trAnalysis" placeholder="拆解爆款元素，每行一条..." style="min-height:100px"></textarea>
            </div>
            <div class="form-group">
                <label class="form-label">二创改编方案</label>
                <textarea class="input-field" id="trAdapt" placeholder="如何改编适配你的账号..."></textarea>
            </div>
            <div class="form-group">
                <label class="form-label">复盘与优化</label>
                <textarea class="input-field" id="trReview" placeholder="复盘上次发布内容的问题和优化方向..."></textarea>
            </div>
        `);

        modal.querySelector('.btn-primary').addEventListener('click', () => {
            const title = document.getElementById('trTitle').value.trim();
            if (!title) return;

            this.trendingData.push({
                id: Date.now() + Math.random(),
                title,
                account: document.getElementById('trAccount').value.trim() || '未知',
                likes: document.getElementById('trLikes').value.trim() || '0',
                comments: '0',
                collects: '0',
                thumb: '视频',
                category: document.getElementById('trCategory').value,
                date: Storage.today(),
                analysis: document.getElementById('trAnalysis').value.split('\n').filter(s => s.trim()),
                adapt: document.getElementById('trAdapt').value.trim(),
                review: document.getElementById('trReview').value.trim()
            });
            Storage.set('trending', this.trendingData);
            App.closeModal();
            this.render();
        });
    },

    deleteItem(id) {
        this.trendingData = this.trendingData.filter(t => String(t.id) !== String(id));
        Storage.set('trending', this.trendingData);
        const activeTab = document.querySelector('.tab-btn.active');
        this.renderList(activeTab ? activeTab.dataset.tab : 'all');
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
