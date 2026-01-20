// 页面切换功能
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const pageId = btn.getAttribute('data-page');
        
        // 移除所有活动状态
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // 激活当前页面
        btn.classList.add('active');
        document.getElementById(`${pageId}-page`).classList.add('active');
    });
});

// ========== 页面一：前台对话窗口功能 ==========
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const transferBtn = document.getElementById('transferBtn');
const transferBanner = document.getElementById('transferBanner');
let unsolvedCount = 0;

// 模拟订单数据
const orderData = {
    orderNo: 'ORD20260115001',
    productImage: '📦', // 可以用实际图片URL替换
    productName: '商品示例',
    productPrice: '¥299.00',
    logisticsStatus: '已发货',
    logisticsDetail: '您的订单已由顺丰快递承运，运单号：SF1234567890。当前状态：已到达【北京分拨中心】，预计明天送达。'
};

// 模拟机器人回复
const botResponses = {
    '如何开发票': '开发票流程如下：1. 登录账户 2. 进入订单详情 3. 点击"申请发票" 4. 填写发票信息 5. 提交申请。我们会在3-5个工作日内处理。',
    '退货流程': '退货流程：1. 在订单详情页点击"申请退货" 2. 选择退货原因 3. 填写退货信息 4. 提交申请 5. 等待审核通过后，按提示寄回商品。',
    '联系人工': '正在为您转接人工客服...'
};

// 快捷问题按钮
document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const question = btn.getAttribute('data-question');
        if (question === '联系人工') {
            triggerTransfer();
        } else if (question === '订单查询') {
            handleOrderQuery();
        } else {
            sendMessage(question, 'user');
            setTimeout(() => {
                sendMessage(botResponses[question] || '抱歉，我暂时无法回答这个问题，请稍后再试。', 'bot');
            }, 500);
        }
    });
});

// 发送消息
function sendMessage(text, type, options = {}) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // 如果包含HTML内容，使用innerHTML，否则使用textContent
    if (options.html) {
        contentDiv.innerHTML = text;
    } else {
        contentDiv.textContent = text;
    }
    
    messageDiv.appendChild(contentDiv);
    
    // 如果是机器人消息，添加反馈按钮（除非是特殊消息类型）
    if (type === 'bot' && !options.skipFeedback) {
        const feedbackDiv = document.createElement('div');
        feedbackDiv.className = 'message-feedback';
        
        const solvedBtn = document.createElement('button');
        solvedBtn.className = 'feedback-btn solved';
        solvedBtn.textContent = '👍 已解决';
        solvedBtn.addEventListener('click', () => {
            solvedBtn.classList.add('active');
            unsolvedBtn.classList.remove('active');
        });
        
        const unsolvedBtn = document.createElement('button');
        unsolvedBtn.className = 'feedback-btn unsolved';
        unsolvedBtn.textContent = '👎 未解决';
        unsolvedBtn.addEventListener('click', () => {
            unsolvedBtn.classList.add('active');
            solvedBtn.classList.remove('active');
            unsolvedCount++;
            
            // 连续两次点击未解决，触发转人工
            if (unsolvedCount >= 2) {
                setTimeout(() => {
                    triggerTransfer();
                }, 1000);
            }
        });
        
        feedbackDiv.appendChild(solvedBtn);
        feedbackDiv.appendChild(unsolvedBtn);
        messageDiv.appendChild(feedbackDiv);
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 处理订单查询
function handleOrderQuery() {
    // 发送用户消息
    sendMessage('订单查询', 'user');
    
    // 延迟后显示机器人回复和订单卡片
    setTimeout(() => {
        // 显示查询结果文本
        sendMessage('已查询到您有1个订单：', 'bot', { skipFeedback: true });
        
        // 显示订单卡片
        setTimeout(() => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message bot-message';
            
            const contentDiv = document.createElement('div');
            contentDiv.className = 'message-content';
            
            // 创建订单卡片
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            orderCard.innerHTML = `
                <div class="order-card-header">
                    <span class="order-number">${orderData.orderNo}</span>
                </div>
                <div class="order-card-body">
                    <div class="order-product-image">${orderData.productImage}</div>
                    <div class="order-product-info">
                        <div class="order-product-name">${orderData.productName}</div>
                        <div class="order-product-price">${orderData.productPrice}</div>
                    </div>
                </div>
            `;
            
            contentDiv.appendChild(orderCard);
            messageDiv.appendChild(contentDiv);
            chatMessages.appendChild(messageDiv);
            
            // 询问是否查询此订单
            setTimeout(() => {
                const confirmDiv = document.createElement('div');
                confirmDiv.className = 'message bot-message';
                
                const confirmContent = document.createElement('div');
                confirmContent.className = 'message-content';
                confirmContent.textContent = '您是想查询这个订单吗？';
                confirmDiv.appendChild(confirmContent);
                
                // 添加确认按钮
                const confirmButtons = document.createElement('div');
                confirmButtons.className = 'confirm-buttons';
                
                const yesBtn = document.createElement('button');
                yesBtn.className = 'confirm-btn yes-btn';
                yesBtn.textContent = '是';
                yesBtn.addEventListener('click', () => {
                    showLogisticsStatus();
                });
                
                const noBtn = document.createElement('button');
                noBtn.className = 'confirm-btn no-btn';
                noBtn.textContent = '否';
                noBtn.addEventListener('click', () => {
                    sendMessage('好的，如果您需要查询其他订单，请提供订单号。', 'bot');
                });
                
                confirmButtons.appendChild(yesBtn);
                confirmButtons.appendChild(noBtn);
                confirmDiv.appendChild(confirmButtons);
                
                chatMessages.appendChild(confirmDiv);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 300);
            
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 300);
    }, 500);
}

// 显示物流状态
function showLogisticsStatus() {
    // 发送用户确认消息
    sendMessage('是', 'user');
    
    // 显示物流状态
    setTimeout(() => {
        const logisticsDiv = document.createElement('div');
        logisticsDiv.className = 'message bot-message';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const logisticsCard = document.createElement('div');
        logisticsCard.className = 'logistics-card';
        logisticsCard.innerHTML = `
            <div class="logistics-header">
                <span class="logistics-status-badge">${orderData.logisticsStatus}</span>
                <span class="logistics-order-no">订单号：${orderData.orderNo}</span>
            </div>
            <div class="logistics-detail">
                ${orderData.logisticsDetail}
            </div>
        `;
        
        contentDiv.appendChild(logisticsCard);
        logisticsDiv.appendChild(contentDiv);
        
        // 添加反馈按钮
        const feedbackDiv = document.createElement('div');
        feedbackDiv.className = 'message-feedback';
        
        const solvedBtn = document.createElement('button');
        solvedBtn.className = 'feedback-btn solved';
        solvedBtn.textContent = '👍 已解决';
        solvedBtn.addEventListener('click', () => {
            solvedBtn.classList.add('active');
            unsolvedBtn.classList.remove('active');
        });
        
        const unsolvedBtn = document.createElement('button');
        unsolvedBtn.className = 'feedback-btn unsolved';
        unsolvedBtn.textContent = '👎 未解决';
        unsolvedBtn.addEventListener('click', () => {
            unsolvedBtn.classList.add('active');
            solvedBtn.classList.remove('active');
            unsolvedCount++;
            
            if (unsolvedCount >= 2) {
                setTimeout(() => {
                    triggerTransfer();
                }, 1000);
            }
        });
        
        feedbackDiv.appendChild(solvedBtn);
        feedbackDiv.appendChild(unsolvedBtn);
        logisticsDiv.appendChild(feedbackDiv);
        
        chatMessages.appendChild(logisticsDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 500);
}

// 发送按钮点击
sendBtn.addEventListener('click', () => {
    const text = userInput.value.trim();
    if (text) {
        sendMessage(text, 'user');
        userInput.value = '';
        
        // 模拟机器人回复
        setTimeout(() => {
            sendMessage('感谢您的提问，我正在为您查询相关信息，请稍候...', 'bot');
        }, 500);
    }
});

// 回车发送
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !userInput.disabled) {
        sendBtn.click();
    }
});

// 转人工功能
function triggerTransfer() {
    transferBanner.style.display = 'block';
    userInput.disabled = true;
    sendBtn.disabled = true;
    unsolvedCount = 0;
}

transferBtn.addEventListener('click', triggerTransfer);

// 初始启用输入框
userInput.disabled = false;

// ========== 页面二：管理后台功能 ==========
// 模拟知识库数据
const knowledgeData = [
    {
        title: '如何查询订单状态？',
        type: '手动QA',
        status: '已索引',
        askedCount: 156,
        solveRate: '85%',
        lastUpdate: '2024-01-15'
    },
    {
        title: '产品使用手册.pdf',
        type: '文档',
        status: '已索引',
        askedCount: 89,
        solveRate: '72%',
        lastUpdate: '2024-01-14'
    },
    {
        title: '退货政策说明',
        type: '手动QA',
        status: '已索引',
        askedCount: 234,
        solveRate: '68%',
        lastUpdate: '2024-01-13'
    },
    {
        title: '发票开具流程.docx',
        type: '文档',
        status: '索引中',
        askedCount: 0,
        solveRate: '-',
        lastUpdate: '2024-01-12'
    },
    {
        title: '会员权益说明',
        type: '手动QA',
        status: '已索引',
        askedCount: 67,
        solveRate: '91%',
        lastUpdate: '2024-01-11'
    },
    {
        title: '物流配送时间',
        type: '手动QA',
        status: '已索引',
        askedCount: 198,
        solveRate: '76%',
        lastUpdate: '2024-01-10'
    }
];

// 渲染知识库表格
function renderKnowledgeTable() {
    const tbody = document.getElementById('knowledgeTableBody');
    tbody.innerHTML = '';
    
    knowledgeData.forEach(item => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td><span class="knowledge-title">${item.title}</span></td>
            <td><span class="type-tag ${item.type === '文档' ? 'document' : 'qa'}">${item.type}</span></td>
            <td><span class="status-tag ${item.status === '已索引' ? 'indexed' : 'indexing'}">${item.status === '已索引' ? '✅ 已索引' : '⏳ 索引中'}</span></td>
            <td>${item.askedCount}</td>
            <td>${item.solveRate}</td>
            <td>${item.lastUpdate}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn" title="编辑">🖊️</button>
                    <button class="action-btn" title="详情">📊</button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 初始化知识库表格
renderKnowledgeTable();

// ========== 页面三：客服工作台功能 ==========
// 模拟对话历史数据
const conversationHistory = [
    {
        type: 'bot',
        content: '您好！我是AI客服，可以问我订单、发票、物流等问题。',
        meta: '置信度：95% | 来源：系统招呼语'
    },
    {
        type: 'user',
        content: '我的订单什么时候能到？'
    },
    {
        type: 'bot',
        content: 'orderInfo', // 特殊标记，表示需要渲染订单信息
        meta: '置信度：92% | 来源：订单系统',
        orderData: {
            orderNo: 'ORD20250145009',
            productImage: '📦',
            productName: '商品示例',
            productPrice: '¥199.00',
            logisticsStatus: '已发货',
            logisticsDetail: '您的订单已由圆通递承运，当前状态：正在揽件。'
        }
    },
    {
        type: 'user',
        content: '能不能快点？'
    },
    {
        type: 'bot',
        content: '抱歉，物流时间由快递公司决定，我们无法干预。如有紧急需求，建议联系快递公司。',
        meta: '置信度：78% | 来源：FAQ#45'
    }
];

// 渲染对话历史
function renderConversationHistory() {
    const historyContainer = document.getElementById('serviceChatHistory');
    historyContainer.innerHTML = '';
    
    conversationHistory.forEach(msg => {
        const msgDiv = document.createElement('div');
        msgDiv.className = `service-message ${msg.type}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'service-message-content';
        
        // 如果是订单信息消息，渲染订单卡片和物流信息
        if (msg.content === 'orderInfo' && msg.orderData) {
            const orderData = msg.orderData;
            
            // 添加文本提示
            const textDiv = document.createElement('div');
            textDiv.textContent = '已查询到您有1个订单：';
            textDiv.style.marginBottom = '10px';
            contentDiv.appendChild(textDiv);
            
            // 创建订单卡片
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            orderCard.innerHTML = `
                <div class="order-card-header">
                    <span class="order-number">${orderData.orderNo}</span>
                </div>
                <div class="order-card-body">
                    <div class="order-product-image">${orderData.productImage}</div>
                    <div class="order-product-info">
                        <div class="order-product-name">${orderData.productName}</div>
                        <div class="order-product-price">${orderData.productPrice}</div>
                    </div>
                </div>
            `;
            contentDiv.appendChild(orderCard);
            
            // 添加物流信息
            const logisticsInfo = document.createElement('div');
            logisticsInfo.className = 'logistics-info';
            logisticsInfo.style.marginTop = '12px';
            logisticsInfo.style.padding = '12px';
            logisticsInfo.style.background = '#f6ffed';
            logisticsInfo.style.borderRadius = '4px';
            logisticsInfo.style.fontSize = '14px';
            logisticsInfo.style.color = '#333';
            logisticsInfo.style.lineHeight = '1.6';
            
            // 构建物流信息HTML
            let logisticsHTML = `<div style="margin-bottom: 8px;"><strong>物流状态：</strong><span style="color: #52c41a; font-weight: 500;">${orderData.logisticsStatus}</span></div>`;
            logisticsHTML += `<div style="margin-bottom: 8px;"><strong>订单号：</strong>${orderData.orderNo}</div>`;
            if (orderData.logisticsDetail) {
                logisticsHTML += `<div>${orderData.logisticsDetail}</div>`;
            }
            
            logisticsInfo.innerHTML = logisticsHTML;
            contentDiv.appendChild(logisticsInfo);
        } else {
            // 普通文本消息
            contentDiv.textContent = msg.content;
        }
        
        msgDiv.appendChild(contentDiv);
        
        if (msg.meta) {
            const metaDiv = document.createElement('div');
            metaDiv.className = 'message-meta';
            metaDiv.textContent = msg.meta;
            msgDiv.appendChild(metaDiv);
        }
        
        historyContainer.appendChild(msgDiv);
    });
    
    historyContainer.scrollTop = historyContainer.scrollHeight;
}

// 初始化对话历史
renderConversationHistory();

// 预设话术按钮
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const serviceInput = document.querySelector('.service-input');
        serviceInput.value = btn.textContent;
    });
});

// 解决并关闭按钮
document.querySelector('.resolve-btn').addEventListener('click', () => {
    if (confirm('确定要解决并关闭此会话吗？')) {
        alert('会话已关闭');
    }
});
