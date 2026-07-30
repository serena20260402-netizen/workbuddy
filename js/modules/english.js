/**
 * 英语学习模块
 * 每日推送TED演讲或口语短文
 */
const EnglishModule = {
    contents: [],
    history: [],

    init() {
        this.contents = this.getContentLibrary();
        this.history = Storage.get('englishHistory', []);
        this.render();
    },

    getContentLibrary() {
        return [
            {
                type: 'TED演讲片段',
                title: 'How to Make Stress Your Friend',
                source: 'Kelly McGonigal | TED',
                text: `I want to stop treating stress as the enemy and instead see it as a positive part of life. When you choose to view your stress response as helpful, you create the biology of courage. When you choose to connect with others under stress, you can create resilience.`,
                vocab: [
                    { word: 'stress', meaning: '压力' },
                    { word: 'response', meaning: '反应；回应' },
                    { word: 'biology', meaning: '生物学；生理机制' },
                    { word: 'courage', meaning: '勇气' },
                    { word: 'resilience', meaning: '韧性；恢复力' }
                ]
            },
            {
                type: '口语短文',
                title: 'Morning Routine',
                source: 'Daily English Practice',
                text: `I usually wake up at six in the morning. The first thing I do is drink a glass of water and stretch for a few minutes. Then I like to spend twenty minutes reading a book or listening to a podcast while having breakfast. This quiet time helps me set the tone for the whole day.`,
                vocab: [
                    { word: 'routine', meaning: '日常；惯例' },
                    { word: 'stretch', meaning: '伸展；拉伸' },
                    { word: 'podcast', meaning: '播客' },
                    { word: 'set the tone', meaning: '定下基调' },
                    { word: 'quiet', meaning: '安静的' }
                ]
            },
            {
                type: 'TED演讲片段',
                title: 'The Power of Vulnerability',
                source: 'Brené Brown | TED',
                text: `Vulnerability is not weakness. It is our most accurate measure of courage. When we were willing to be imperfect and authentic, that is when we truly connect with others. We don't have to be perfect to be worthy of love and belonging.`,
                vocab: [
                    { word: 'vulnerability', meaning: '脆弱性' },
                    { word: 'measure', meaning: '衡量标准' },
                    { word: 'courage', meaning: '勇气' },
                    { word: 'authentic', meaning: '真实的' },
                    { word: 'belonging', meaning: '归属感' }
                ]
            },
            {
                type: '口语短文',
                title: 'Talking About Hobbies',
                source: 'Spoken English Daily',
                text: `In my free time, I enjoy doing a variety of things. I'm really into photography because it allows me to capture beautiful moments. I also love cooking — trying out new recipes is always exciting. On weekends, I often go hiking with friends to enjoy nature and get some exercise.`,
                vocab: [
                    { word: "be into", meaning: '对…感兴趣' },
                    { word: 'capture', meaning: '捕捉；记录' },
                    { word: 'recipe', meaning: '食谱；做法' },
                    { word: 'hiking', meaning: '徒步旅行' },
                    { word: 'variety', meaning: '多样性；多种' }
                ]
            },
            {
                type: 'TED演讲片段',
                title: 'Grit: The Power of Passion',
                source: 'Angela Duckworth | TED',
                text: `Grit is passion and perseverance for very long-term goals. Grit is having stamina. Grit is sticking with your future, day in, day out. Not just for the week, not just for the month, but for years. And working really hard to make that future a reality.`,
                vocab: [
                    { word: 'grit', meaning: '毅力；坚毅' },
                    { word: 'perseverance', meaning: '坚持不懈' },
                    { word: 'stamina', meaning: '耐力' },
                    { word: 'stick with', meaning: '坚持；紧跟' },
                    { word: 'reality', meaning: '现实' }
                ]
            },
            {
                type: '口语短文',
                title: 'At the Coffee Shop',
                source: 'Daily Conversations',
                text: `Could I get a large iced latte, please? With oat milk if you have it. Actually, make it a medium — I'm trying to cut back on caffeine. Do you have any sugar-free syrup? I'd also like a blueberry muffin if they're still warm.`,
                vocab: [
                    { word: 'iced latte', meaning: '冰拿铁' },
                    { word: 'oat milk', meaning: '燕麦奶' },
                    { word: 'cut back', meaning: '减少' },
                    { word: 'caffeine', meaning: '咖啡因' },
                    { word: 'syrup', meaning: '糖浆' }
                ]
            }
        ];
    },

    render() {
        const container = document.getElementById('mainContent');
        const todayIndex = this.getTodayContentIndex();
        const content = this.contents[todayIndex];
        const today = Storage.today();

        container.innerHTML = `
            <div class="module-section active">
                <div class="section-header">
                    <div>
                        <div class="section-header-title">英语学习</div>
                        <div class="section-header-subtitle">每日一篇 TED/口语短文练习</div>
                    </div>
                </div>

                <div class="english-content-card">
                    <div class="english-content-header">
                        <div class="english-type">${content.type}</div>
                        <div class="english-title">${content.title}</div>
                        <div class="english-source">来源：${content.source}</div>
                    </div>
                    <div class="english-body">
                        <div class="english-text" id="englishText">${this.escapeHtml(content.text)}</div>
                        <div class="english-vocab">
                            <div class="english-vocab-title">重点词汇</div>
                            ${content.vocab.map(v => `
                                <div class="english-vocab-item">
                                    <span class="english-vocab-word">${v.word}</span>
                                    <span class="english-vocab-meaning"> ${v.meaning}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="english-actions">
                        <button class="btn btn-outline btn-sm" id="readAloudBtn">🔊 朗读</button>
                        <button class="btn btn-outline btn-sm" id="markDoneBtn">✓ 已学习</button>
                        <button class="btn btn-primary btn-sm" id="nextContentBtn">下一篇 →</button>
                    </div>
                </div>

                <div class="card">
                    <div class="card-title">
                        <span class="card-title-icon">@</span>
                        学习记录
                    </div>
                    <div id="englishHistoryList"></div>
                </div>
            </div>
        `;

        this.renderHistory();
        this.bindEvents(content, todayIndex);
    },

    getTodayContentIndex() {
        const today = new Date();
        const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
        return dayOfYear % this.contents.length;
    },

    renderHistory() {
        const listEl = document.getElementById('englishHistoryList');
        if (!listEl) return;

        if (this.history.length === 0) {
            listEl.innerHTML = `<div class="empty-state" style="padding:20px"><div class="empty-state-text">还没有学习记录</div></div>`;
            return;
        }

        const recent = this.history.slice(-5).reverse();
        listEl.innerHTML = recent.map(h => `
                    <div class="english-history-item">
                <span>${this.escapeHtml(h.title)}</span>
                <span class="english-history-date">${Storage.formatDate(h.date)}</span>
            </div>
        `).join('');
    },

    bindEvents(content, index) {
        const container = document.getElementById('mainContent');

        // 朗读
        const readBtn = document.getElementById('readAloudBtn');
        if (readBtn) {
            readBtn.addEventListener('click', () => {
                if ('speechSynthesis' in window) {
                    const utterance = new SpeechSynthesisUtterance(content.text);
                    utterance.lang = 'en-US';
                    utterance.rate = 0.9;
                    speechSynthesis.speak(utterance);
                } else {
                    alert('您的浏览器不支持语音朗读功能');
                }
            });
        }

        // 标记完成
            const btn = document.getElementById('markDoneBtn');
            if (btn) {
                btn.addEventListener('click', () => {
                this.history.push({
                    title: content.title,
                    type: content.type,
                    date: Storage.today()
                });
                Storage.set('englishHistory', this.history);
                this.renderHistory();
                btn.textContent = '已学习';
                btn.style.background = 'var(--accent)';
                btn.style.color = 'white';
                btn.style.borderColor = 'var(--accent)';
            });
        }

        // 下一篇
        const nextBtn = document.getElementById('nextContentBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const nextIndex = (index + 1) % this.contents.length;
                const nextContent = this.contents[nextIndex];
                document.querySelector('.english-type').textContent = nextContent.type;
                document.querySelector('.english-title').textContent = nextContent.title;
                document.querySelector('.english-source').textContent = '来源：' + nextContent.source;
                document.getElementById('englishText').textContent = nextContent.text;
                // 更新词汇
                const vocabEl = document.querySelector('.english-vocab');
                vocabEl.innerHTML = `
                    <div class="english-vocab-title">📖 重点词汇</div>
                    ${nextContent.vocab.map(v => `
                        <div class="english-vocab-item">
                            <span class="english-vocab-word">${v.word}</span>
                            <span class="english-vocab-meaning"> ${v.meaning}</span>
                        </div>
                    `).join('')}
                `;
                // 重新绑定事件
                this.bindEvents(nextContent, nextIndex);
            });
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
};
