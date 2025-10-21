// DOM 요소 가져오기
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const darkModeToggle = document.getElementById('darkModeToggle');
const prioritySelect = document.getElementById('prioritySelect');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');

// 상태 변수
let todos = [];
let currentFilter = 'all';
let searchTerm = '';
let editingId = null;

// 로컬 스토리지에서 데이터 불러오기
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
        renderTodos();
    }
}

// 다크 모드 상태 불러오기
function loadDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }
}

// 로컬 스토리지에 데이터 저장하기
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 다크 모드 토글
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    darkModeToggle.textContent = isDarkMode ? '☀️' : '🌙';
    localStorage.setItem('darkMode', isDarkMode);
}

// 할 일 추가
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        alert('할 일을 입력해주세요!');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: prioritySelect.value
    };

    todos.push(todo);
    todoInput.value = '';
    prioritySelect.value = 'medium';
    saveTodos();
    renderTodos();
}

// 할 일 삭제
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
}

// 할 일 완료 상태 토글
function toggleComplete(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 할 일 수정 모드 시작
function startEdit(id) {
    editingId = id;
    renderTodos();
}

// 할 일 수정 저장
function saveEdit(id, newText) {
    const text = newText.trim();
    if (text === '') {
        alert('할 일을 입력해주세요!');
        return;
    }

    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.text = text;
        editingId = null;
        saveTodos();
        renderTodos();
    }
}

// 할 일 수정 취소
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// 필터 적용
function setFilter(filter) {
    currentFilter = filter;

    // 필터 버튼 활성화 상태 업데이트
    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// 검색어 업데이트
function updateSearch(term) {
    searchTerm = term.toLowerCase();
    renderTodos();
}

// 할 일 필터링
function getFilteredTodos() {
    let filtered = todos;

    // 완료 상태 필터
    if (currentFilter === 'active') {
        filtered = filtered.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(todo => todo.completed);
    }

    // 검색어 필터
    if (searchTerm) {
        filtered = filtered.filter(todo =>
            todo.text.toLowerCase().includes(searchTerm)
        );
    }

    return filtered;
}

// 우선순위 텍스트 가져오기
function getPriorityText(priority) {
    const priorityMap = {
        high: '높음',
        medium: '중간',
        low: '낮음'
    };
    return priorityMap[priority] || '중간';
}

// 통계 업데이트
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;

    totalCount.textContent = total;
    completedCount.textContent = completed;
}

// 할 일 목록 렌더링
function renderTodos() {
    todoList.innerHTML = '';

    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        const message = searchTerm
            ? '검색 결과가 없습니다.'
            : '아직 할 일이 없습니다.';
        todoList.innerHTML = `<li class="empty-state">${message}</li>`;
    } else {
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`;

            const isEditing = editingId === todo.id;

            if (isEditing) {
                // 수정 모드
                li.innerHTML = `
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                    <input type="text" class="todo-edit-input" value="${todo.text}">
                    <div class="todo-actions">
                        <button class="save-btn">저장</button>
                        <button class="cancel-btn">취소</button>
                    </div>
                `;

                const editInput = li.querySelector('.todo-edit-input');
                const saveBtn = li.querySelector('.save-btn');
                const cancelBtn = li.querySelector('.cancel-btn');

                // 자동 포커스
                setTimeout(() => editInput.focus(), 0);

                // 엔터키로 저장
                editInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        saveEdit(todo.id, editInput.value);
                    }
                });

                // ESC 키로 취소
                editInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        cancelEdit();
                    }
                });

                saveBtn.addEventListener('click', () => saveEdit(todo.id, editInput.value));
                cancelBtn.addEventListener('click', () => cancelEdit());

                const checkbox = li.querySelector('.todo-checkbox');
                checkbox.addEventListener('change', () => toggleComplete(todo.id));
            } else {
                // 일반 모드
                li.innerHTML = `
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="priority-badge ${todo.priority}">${getPriorityText(todo.priority)}</span>
                    <span class="todo-text">${todo.text}</span>
                    <div class="todo-actions">
                        <button class="edit-btn">수정</button>
                        <button class="delete-btn">삭제</button>
                    </div>
                `;

                const checkbox = li.querySelector('.todo-checkbox');
                const editBtn = li.querySelector('.edit-btn');
                const deleteBtn = li.querySelector('.delete-btn');

                checkbox.addEventListener('change', () => toggleComplete(todo.id));
                editBtn.addEventListener('click', () => startEdit(todo.id));
                deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
            }

            todoList.appendChild(li);
        });
    }

    updateStats();
}

// 이벤트 리스너
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

darkModeToggle.addEventListener('click', toggleDarkMode);

searchInput.addEventListener('input', (e) => {
    updateSearch(e.target.value);
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// 초기 로드
loadDarkMode();
loadTodos();
