 const input = document.getElementById('todo-input');
        const addBtn = document.getElementById('add-btn');
        const aiBtn = document.getElementById('ai-btn');
        const list = document.getElementById('todo-list');
        const searchInput = document.getElementById('search-input');
        const filterBtns = document.querySelectorAll('.filter-btn');
        const priorityBtns = document.querySelectorAll('.priority-btn');
        const sortSelect = document.getElementById('sort-select');
        const emptyState = document.getElementById('empty-state');
        const aiSuggestionContainer = document.getElementById('ai-suggestion-container');

        let todos = [];
        let currentFilter = 'all';
        let currentPriority = 'low';
        let searchQuery = '';
        let sortBy = 'date';

        // Priority selection
        priorityBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                priorityBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                currentPriority = btn.dataset.priority;
            });
        });

        // Filter functionality
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                render();
            });
        });

        // Search functionality
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            render();
        });

        // Sort functionality
        sortSelect.addEventListener('change', (e) => {
            sortBy = e.target.value;
            render();
        });

        function updateStats() {
            const total = todos.length;
            const completed = todos.filter(t => t.completed).length;
            const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;
            
            document.getElementById('total-tasks').textContent = total;
            document.getElementById('completed-tasks').textContent = completed;
            document.getElementById('productivity-score').textContent = productivity + '%';
        }

        function createTodoNode(todo, index) {
            const li = document.createElement('li');
            li.className = `todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'todo-checkbox';
            checkbox.checked = todo.completed;
            checkbox.addEventListener('change', () => {
                todo.completed = checkbox.checked;
                render();
            });
            
            const content = document.createElement('div');
            content.className = 'todo-content';
            
            const textSpan = document.createElement('div');
            textSpan.className = `todo-text ${todo.completed ? 'completed' : ''}`;
            textSpan.textContent = todo.text;
            textSpan.addEventListener('dblclick', () => {
                const newText = prompt('Edit task', todo.text);
                if (newText && newText.trim()) {
                    todo.text = newText.trim();
                    render();
                }
            });
            
            const meta = document.createElement('div');
            meta.className = 'todo-meta';
            
            const priorityBadge = document.createElement('span');
            priorityBadge.className = `priority-badge priority-${todo.priority}`;
            priorityBadge.textContent = todo.priority.toUpperCase();
            
            const dateSpan = document.createElement('span');
            dateSpan.textContent = `📅 ${todo.date}`;
            
            const categoryTag = document.createElement('span');
            categoryTag.className = 'category-tag';
            categoryTag.textContent = todo.category || 'General';
            
            meta.appendChild(priorityBadge);
            meta.appendChild(dateSpan);
            meta.appendChild(categoryTag);
            
            content.appendChild(textSpan);
            content.appendChild(meta);
            
            const actions = document.createElement('div');
            actions.className = 'todo-actions';
            
            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn btn-edit';
            editBtn.textContent = '✏️ Edit';
            editBtn.addEventListener('click', () => {
                const newText = prompt('Edit task', todo.text);
                if (newText && newText.trim()) {
                    todo.text = newText.trim();
                    render();
                }
            });
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn btn-delete';
            deleteBtn.textContent = '🗑️ Delete';
            deleteBtn.addEventListener('click', () => {
                todos.splice(index, 1);
                render();
            });
            
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);
            
            li.appendChild(checkbox);
            li.appendChild(content);
            li.appendChild(actions);
            
            return li;
        }

        function sortTodos(todosArray) {
            const sorted = [...todosArray];
            
            if (sortBy === 'priority') {
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
            } else if (sortBy === 'alphabetical') {
                sorted.sort((a, b) => a.text.localeCompare(b.text));
            } else {
                // Sort by date (newest first)
                sorted.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            }
            
            return sorted;
        }

        function filterTodos() {
            let filtered = todos;
            
            // Apply filter
            if (currentFilter === 'active') {
                filtered = filtered.filter(t => !t.completed);
            } else if (currentFilter === 'completed') {
                filtered = filtered.filter(t => t.completed);
            } else if (['high', 'medium', 'low'].includes(currentFilter)) {
                filtered = filtered.filter(t => t.priority === currentFilter);
            }
            
            // Apply search
            if (searchQuery) {
                filtered = filtered.filter(t => 
                    t.text.toLowerCase().includes(searchQuery)
                );
            }
            
            return filtered;
        }

        function render() {
            list.innerHTML = '';
            const filtered = filterTodos();
            const sorted = sortTodos(filtered);
            
            if (sorted.length === 0) {
                emptyState.style.display = 'block';
            } else {
                emptyState.style.display = 'none';
                sorted.forEach((todo, index) => {
                    const originalIndex = todos.indexOf(todo);
                    const node = createTodoNode(todo, originalIndex);
                    list.appendChild(node);
                });
            }
            
            updateStats();
        }

        function categorizeTask(text) {
            const categories = {
                'Work': ['meeting', 'work', 'project', 'deadline', 'email', 'presentation'],
                'Personal': ['buy', 'call', 'visit', 'book', 'appointment'],
                'Health': ['exercise', 'gym', 'workout', 'doctor', 'health'],
                'Learning': ['learn', 'study', 'read', 'course', 'practice']
            };
            
            const lowerText = text.toLowerCase();
            for (const [category, keywords] of Object.entries(categories)) {
                if (keywords.some(keyword => lowerText.includes(keyword))) {
                    return category;
                }
            }
            return 'General';
        }

        function addTodo() {
            const text = input.value.trim();
            if (!text) return;
            
            const newTodo = {
                text,
                completed: false,
                priority: currentPriority,
                date: new Date().toLocaleDateString(),
                timestamp: Date.now(),
                category: categorizeTask(text)
            };
            
            todos.unshift(newTodo);
            input.value = '';
            render();
            
            // Reset to low priority after adding
            priorityBtns.forEach(b => b.classList.remove('selected'));
            document.querySelector('.priority-btn.low').classList.add('selected');
            currentPriority = 'low';
        }

        async function getAISuggestions() {
            aiBtn.disabled = true;
            aiBtn.textContent = '⏳ Thinking...';
            
            aiSuggestionContainer.innerHTML = '<div class="loading">AI is analyzing your tasks...</div>';
            
            try {
                const taskContext = todos.length > 0 
                    ? `Current tasks: ${todos.map(t => t.text).slice(0, 5).join(', ')}`
                    : 'No current tasks';
                
                const response = await fetch('https://api.anthropic.com/v1/messages', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: 'claude-sonnet-4-20250514',
                        max_tokens: 1000,
                        messages: [{
                            role: 'user',
                            content: `You are a productivity assistant. ${taskContext}. 
                            
                            Suggest 3 productive tasks for today. Format each as a brief, actionable item (max 60 characters each).
                            Consider productivity, health, learning, and work balance.
                            
                            Return ONLY a JSON array like this, with no other text:
                            ["task 1", "task 2", "task 3"]`
                        }]
                    })
                });
                
                const data = await response.json();
                const content = data.content.find(c => c.type === 'text')?.text || '';
                
                // Extract JSON from response
                const jsonMatch = content.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                    const suggestions = JSON.parse(jsonMatch[0]);
                    displayAISuggestions(suggestions);
                } else {
                    throw new Error('Invalid response format');
                }
                
            } catch (error) {
                aiSuggestionContainer.innerHTML = `
                    <div class="ai-suggestion">
                        ❌ Couldn't get AI suggestions. Try again!
                    </div>
                `;
            } finally {
                aiBtn.disabled = false;
                aiBtn.textContent = '✨ AI Suggest';
            }
        }

        function displayAISuggestions(suggestions) {
            aiSuggestionContainer.innerHTML = `
                <div class="ai-suggestion">
                    <h3 style="margin-bottom: 10px;">💡 AI Suggested Tasks:</h3>
                    ${suggestions.map((s, i) => `
                        <div style="margin: 8px 0; cursor: pointer; padding: 8px; background: rgba(255,255,255,0.2); border-radius: 8px;"
                             onclick="addSuggestedTask('${s.replace(/'/g, "\\'")}')">
                            ${i + 1}. ${s} <span style="float: right;">➕ Add</span>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        window.addSuggestedTask = function(task) {
            input.value = task;
            addTodo();
        };

        addBtn.addEventListener('click', addTodo);
        aiBtn.addEventListener('click', getAISuggestions);
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });

        render();
    