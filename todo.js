 
        const todoInput = document.getElementById('todoInput');
        const addBtn = document.getElementById('addBtn');
        const todoList = document.getElementById('todoList');
        const todoListItems = document.querySelectorAll('.todo-item');
        const filterBtns = document.querySelectorAll('.filter-btn');
        const clearCompletedBtn = document.getElementById('clearCompleted');
        const themeToggle = document.getElementById('themeToggle');
        const editModal = document.getElementById('editModal');
        const editInput = document.getElementById('editInput');
        const cancelEditBtn = document.getElementById('cancelEdit');
        const saveEditBtn = document.getElementById('saveEdit');
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const clearCompletedSection = document.getElementById('clearCompletedSection');
       
        let todos = JSON.parse(localStorage.getItem('todos')) || [];
        let currentFilter = 'all';
        let editingId = null;
        let draggedItem = null;
        
        document.addEventListener('DOMContentLoaded', () => {
            renderTodos();
            updateStats();
            checkTheme();
        });
        
        function checkTheme() {
            if (localStorage.getItem('theme') === 'dark') {
                document.body.classList.add('dark-mode');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
        }
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
       
        addBtn.addEventListener('click', addTodo);
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });
        function addTodo() {
            const text = todoInput.value.trim();
            if (text === '') {
                showToast('Please enter a task!', 'warning');
                return;
            }
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            todos.unshift(todo);
            saveTodos();
            renderTodos();
            updateStats();
            todoInput.value = '';
            showToast('Task added successfully!', 'success');
        }
        
        function renderTodos() {
            const filteredTodos = todos.filter(todo => {
                if (currentFilter === 'active') return !todo.completed;
                if (currentFilter === 'completed') return todo.completed;
                return true;
            });
            if (filteredTodos.length === 0) {
                todoList.innerHTML = `
                    <li class="empty-state">
                        <i class="fas fa-clipboard-list"></i>
                        <h3>${currentFilter === 'all' ? 'No tasks yet' : 'No ' + currentFilter + ' tasks'}</h3>
                        <p>${currentFilter === 'all' ? 'Add a task above to get started!' : 'Try changing your filter'}</p>
                    </li>
                `;
            } else {
                todoList.innerHTML = filteredTodos.map(todo => `
                    <li class="todo-item ${todo.completed ? 'completed' : ''}" draggable="true" data-id="${todo.id}">
                        <div class="checkbox-wrapper">
                            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
                            <span class="custom-checkbox">
                                <i class="fas fa-check"></i>
                            </span>
                        </div>
                        <span class="todo-text">${escapeHtml(todo.text)}</span>
                        <div class="todo-actions">
                            <button class="action-btn edit-btn" onclick="openEditModal(${todo.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete-btn" onclick="deleteTodo(${todo.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </li>
                `).join('');
            }
            // Show/hide clear completed button
            const completedCount = todos.filter(t => t.completed).length;
            clearCompletedSection.style.display = completedCount > 0 ? 'block' : 'none';
            // Add drag and drop listeners
            addDragAndDropListeners();
        }
        
        window.toggleTodo = function(id) {
            const todo = todos.find(t => t.id === id);
            if (todo) {
                todo.completed = !todo.completed;
                saveTodos();
                renderTodos();
                updateStats();
                showToast(todo.completed ? 'Task completed!' : 'Task marked as active', 'success');
            }
        };
        
        window.deleteTodo = function(id) {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
            updateStats();
            showToast('Task deleted', 'warning');
        };
        
        window.openEditModal = function(id) {
            const todo = todos.find(t => t.id === id);
            if (todo) {
                editingId = id;
                editInput.value = todo.text;
                editModal.classList.add('show');
                editInput.focus();
            }
        };
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) {
                closeEditModal();
            }
        });
        function closeEditModal() {
            editModal.classList.remove('show');
            editingId = null;
        }
        cancelEditBtn.addEventListener('click', closeEditModal);
        saveEditBtn.addEventListener('click', () => {
            const newText = editInput.value.trim();
            if (newText === '') {
                showToast('Task cannot be empty!', 'warning');
                return;
            }
            const todo = todos.find(t => t.id === editingId);
            if (todo) {
                todo.text = newText;
                saveTodos();
                renderTodos();
                updateStats();
                showToast('Task updated!', 'success');
            }
            closeEditModal();
        });
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEditBtn.click();
        });
        // Filter Todos
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTodos();
            });
        });
        
        clearCompletedBtn.addEventListener('click', () => {
            const completedCount = todos.filter(t => t.completed).length;
            todos = todos.filter(t => !t.completed);
            saveTodos();
            renderTodos();
            updateStats();
            showToast(`${completedCount} completed tasks cleared`, 'warning');
        });
        
        function addDragAndDropListeners() {
            const items = document.querySelectorAll('.todo-item');
            
            items.forEach(item => {
                item.addEventListener('dragstart', handleDragStart);
                item.addEventListener('dragend', handleDragEnd);
                item.addEventListener('dragover', handleDragOver);
                item.addEventListener('drop', handleDrop);
                item.addEventListener('dragenter', handleDragEnter);
                item.addEventListener('dragleave', handleDragLeave);
            });
        }
        function handleDragStart(e) {
            draggedItem = this;
            this.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        }
        function handleDragEnd(e) {
            this.classList.remove('dragging');
            draggedItem = null;
        }
        function handleDragOver(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }
        function handleDragEnter(e) {
            this.style.transform = 'scale(1.02)';
            this.style.boxShadow = 'var(--shadow-lg)';
        }
        function handleDragLeave(e) {
            this.style.transform = '';
            this.style.boxShadow = '';
        }
        function handleDrop(e) {
            e.preventDefault();
            this.style.transform = '';
            this.style.boxShadow = '';
            if (draggedItem !== this) {
                const draggedId = parseInt(draggedItem.dataset.id);
                const droppedId = parseInt(this.dataset.id);
                const draggedIndex = todos.findIndex(t => t.id === draggedId);
                const droppedIndex = todos.findIndex(t => t.id === droppedId);
                // Swap items
                const [removed] = todos.splice(draggedIndex, 1);
                todos.splice(droppedIndex, 0, removed);
                saveTodos();
                renderTodos();
            }
        }
        
        function updateStats() {
            const total = todos.length;
            const completed = todos.filter(t => t.completed).length;
            const pending = total - completed;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
            document.getElementById('totalTodos').textContent = total;
            document.getElementById('completedTodos').textContent = completed;
            document.getElementById('pendingTodos').textContent = pending;
            document.getElementById('progressPercent').textContent = progress + '%';
            document.getElementById('progressFill').style.width = progress + '%';
        }
        
        function showToast(message, type = 'success') {
            toast.className = 'toast ' + type;
            toastMessage.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
        // Local Storage
        function saveTodos() {
            localStorage.setItem('todos', JSON.stringify(todos));
        }
        
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        // Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + N to focus input
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                todoInput.focus();
            }
        });