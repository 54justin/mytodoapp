// ===== 待辦事項應用主程式 =====

class TodoApp {
    constructor() {
        // DOM 元素
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.clearBtn = document.getElementById('clearBtn');
        
        // 計數器
        this.totalCountEl = document.getElementById('totalCount');
        this.activeCountEl = document.getElementById('activeCount');
        this.completedCountEl = document.getElementById('completedCount');

        // 應用狀態
        this.todos = [];
        this.currentFilter = 'all'; // all, active, completed
        this.storageKey = 'todoapp_data';

        // 初始化
        this.init();
    }

    // 初始化應用
    init() {
        this.loadFromStorage();
        this.attachEventListeners();
        this.render();
    }

    // 綁定事件監聽器
    attachEventListeners() {
        // 新增待辦事項
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 篩選按鈕
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });

        // 清除已完成項目
        this.clearBtn.addEventListener('click', () => this.clearCompleted());
    }

    // 新增待辦事項
    addTodo() {
        const text = this.todoInput.value.trim();
        
        // 驗證輸入
        if (!text) {
            alert('請輸入待辦事項');
            return;
        }

        // 建立新待辦事項物件
        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // 加入陣列
        this.todos.push(todo);

        // 保存並重新渲染
        this.saveToStorage();
        this.render();

        // 清空輸入框並聚焦
        this.todoInput.value = '';
        this.todoInput.focus();
    }

    // 切換待辦事項完成狀態
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    // 刪除待辦事項
    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveToStorage();
        this.render();
    }

    // 清除已完成的項目
    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount === 0) {
            alert('沒有已完成的項目');
            return;
        }

        if (confirm(`確認刪除 ${completedCount} 個已完成項目嗎?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToStorage();
            this.render();
        }
    }

    // 取得已篩選的待辦事項
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            case 'all':
            default:
                return this.todos;
        }
    }

    // 更新計數器
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const active = total - completed;

        this.totalCountEl.textContent = total;
        this.activeCountEl.textContent = active;
        this.completedCountEl.textContent = completed;

        // 更新清除按鈕狀態
        this.clearBtn.disabled = completed === 0;
    }

    // 渲染 UI
    render() {
        // 更新統計
        this.updateStats();

        // 取得已篩選的待辦事項
        const filteredTodos = this.getFilteredTodos();

        // 清空清單
        this.todoList.innerHTML = '';

        // 如果沒有待辦事項，顯示空狀態
        if (filteredTodos.length === 0) {
            this.emptyState.classList.remove('hidden');
            return;
        }

        this.emptyState.classList.add('hidden');

        // 渲染每個待辦事項
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    data-id="${todo.id}"
                >
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <button class="delete-btn" data-id="${todo.id}">刪除</button>
            `;

            // 綁定複選框事件
            const checkbox = li.querySelector('.checkbox');
            checkbox.addEventListener('change', () => this.toggleTodo(todo.id));

            // 綁定刪除按鈕事件
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

            this.todoList.appendChild(li);
        });
    }

    // HTML 轉義 - 防止 XSS 攻擊
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 保存到 localStorage
    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
        } catch (e) {
            console.error('儲存資料失敗:', e);
        }
    }

    // 從 localStorage 載入資料
    loadFromStorage() {
        try {
            const data = localStorage.getItem(this.storageKey);
            this.todos = data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('載入資料失敗:', e);
            this.todos = [];
        }
    }
}

// 當 DOM 準備好時，初始化應用
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
