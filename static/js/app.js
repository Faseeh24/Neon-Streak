document.addEventListener('DOMContentLoaded', () => {
    // ---- State ----
    let currentWeekStart = getMonday(new Date());
    let habitsData = [];
    
    // ---- Elements ----
    const daysHeaderContainer = document.getElementById('days-header-container');
    const habitGrid = document.getElementById('habit-grid');
    const emptyState = document.getElementById('empty-state');
    const trackerContent = document.getElementById('tracker-content');
    const loadingState = document.getElementById('loading');
    
    const weekLabel = document.getElementById('week-label');
    const prevWeekBtn = document.getElementById('prev-week');
    const nextWeekBtn = document.getElementById('next-week');
    const todayBtn = document.getElementById('today-btn');
    
    const newHabitInput = document.getElementById('new-habit-input');
    const firstHabitInput = document.getElementById('first-habit-input');
    const addFirstHabitBtn = document.getElementById('add-first-habit-btn');
    
    // Modal Elements
    const modal = document.getElementById('habit-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalHabitId = document.getElementById('modal-habit-id');
    const modalHabitName = document.getElementById('modal-habit-name');
    const saveHabitBtn = document.getElementById('save-habit-btn');
    const deleteHabitBtn = document.getElementById('delete-habit-btn');

    // ---- Date Utilities ----
    function getMonday(d) {
        d = new Date(d);
        let day = d.getDay(),
            diff = d.getDate() - day + (day === 0 ? -6 : 1); 
        d.setHours(0,0,0,0);
        return new Date(d.setDate(diff));
    }

    function addDays(date, days) {
        let result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    function formatDate(date) {
        // Returns YYYY-MM-DD in local time zone
        const offset = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - (offset * 60 * 1000));
        return localDate.toISOString().split('T')[0];
    }
    
    function isToday(date) {
        return formatDate(date) === formatDate(new Date());
    }

    function isFuture(date) {
        return formatDate(date) > formatDate(new Date());
    }

    // ---- Fetch Data ----
    async function fetchHabits() {
        try {
            const res = await fetch('/api/habits');
            habitsData = await res.json();
            render();
        } catch (err) {
            console.error('Failed to fetch habits', err);
        }
    }

    // ---- Render Logic ----
    function render() {
        loadingState.style.display = 'none';
        
        if (habitsData.length === 0) {
            emptyState.style.display = 'block';
            trackerContent.style.display = 'none';
            updateWeekLabel();
            return;
        }

        emptyState.style.display = 'none';
        trackerContent.style.display = 'block';
        
        updateWeekLabel();
        renderDaysHeader();
        renderHabitGrid();
    }

    function updateWeekLabel() {
        const todayMonday = getMonday(new Date());
        
        if (currentWeekStart.getTime() === todayMonday.getTime()) {
            weekLabel.textContent = "This Week";
            todayBtn.style.display = "none";
        } else {
            // Check if last week or next week etc
            const diffTime = currentWeekStart - todayMonday;
            const diffWeeks = Math.round(diffTime / (1000 * 60 * 60 * 24 * 7));
            
            if (diffWeeks === -1) weekLabel.textContent = "Last Week";
            else if (diffWeeks === 1) weekLabel.textContent = "Next Week";
            else {
                // Formatting date like "Oct 12 - Oct 18"
                const end = addDays(currentWeekStart, 6);
                const opts = { month: 'short', day: 'numeric' };
                weekLabel.textContent = `${currentWeekStart.toLocaleDateString(undefined, opts)} - ${end.toLocaleDateString(undefined, opts)}`;
            }
            todayBtn.style.display = "inline-block";
        }
    }

    function renderDaysHeader() {
        daysHeaderContainer.innerHTML = '';
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        
        for (let i = 0; i < 7; i++) {
            const date = addDays(currentWeekStart, i);
            const isT = isToday(date);
            
            const div = document.createElement('div');
            div.className = `day-header ${isT ? 'is-today' : ''}`;
            
            div.innerHTML = `
                <span class="day-name">${days[i]}</span>
                <span class="day-num">${date.getDate()}</span>
            `;
            daysHeaderContainer.appendChild(div);
        }
    }

    function renderHabitGrid() {
        habitGrid.innerHTML = '';

        habitsData.forEach(habit => {
            const row = document.createElement('div');
            row.className = 'habit-row';

            // Habit Info
            const info = document.createElement('div');
            info.className = 'habit-info';
            info.innerHTML = `
                <span class="habit-name" title="${habit.name}">${habit.name}</span>
                <div class="habit-streak ${habit.streak > 0 ? 'has-streak' : ''}" title="Current Streak">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="${habit.streak > 0 ? 'currentColor' : 'none'}"><path d="M17.657 18.657A8 8 0 016.343 7.343S7 9 7 9a8.001 8.001 0 0110.657 9.657z"/></svg>
                    <span>${habit.streak}</span>
                </div>
            `;
            info.addEventListener('click', () => openModal(habit));
            row.appendChild(info);

            // Days Grid
            const daysGrid = document.createElement('div');
            daysGrid.className = 'days-grid';

            for (let i = 0; i < 7; i++) {
                const date = addDays(currentWeekStart, i);
                const dateStr = formatDate(date);
                const isT = isToday(date);
                const isF = isFuture(date);
                const isChecked = habit.logs.includes(dateStr);

                const cell = document.createElement('div');
                cell.className = `day-cell ${isT ? 'is-today' : ''}`;

                const btn = document.createElement('button');
                btn.className = `check-btn ${isChecked ? 'checked' : ''}`;
                
                // Disable future dates
                if (isF) {
                    btn.disabled = true;
                } else {
                    btn.addEventListener('click', () => toggleHabit(habit.id, dateStr, btn, habit));
                }

                cell.appendChild(btn);
                daysGrid.appendChild(cell);
            }

            row.appendChild(daysGrid);
            habitGrid.appendChild(row);
        });
    }

    // ---- API Actions ----
    async function toggleHabit(habitId, dateStr, btnRef, habitRef) {
        // Optimistic UI updates
        const isCurrentlyChecked = btnRef.classList.contains('checked');
        if (isCurrentlyChecked) {
            btnRef.classList.remove('checked');
            habitRef.logs = habitRef.logs.filter(d => d !== dateStr);
        } else {
            btnRef.classList.add('checked');
            habitRef.logs.push(dateStr);
            // Vibrate if supported
            if (navigator.vibrate) navigator.vibrate(50);
        }

        try {
            const res = await fetch(`/api/habits/${habitId}/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date: dateStr })
            });
            const data = await res.json();
            
            // Sync with server source of truth
            habitRef.streak = data.streak;
            // Force re-render of this row's streak info
            renderHabitGrid();
            
        } catch (err) {
            console.error('Failed to toggle', err);
            // Revert on error
            fetchHabits();
        }
    }

    async function addHabit(name) {
        if (!name.trim()) return;
        try {
            await fetch('/api/habits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim() })
            });
            fetchHabits();
        } catch (err) {
            console.error('Failed to add habit', err);
        }
    }

    async function renameHabit(habitId, newName) {
        if (!newName.trim()) return;
        try {
            await fetch(`/api/habits/${habitId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName.trim() })
            });
            closeModal();
            fetchHabits();
        } catch (err) {
            console.error('Failed to rename habit', err);
        }
    }

    async function deleteHabit(habitId) {
        if (!confirm('Are you sure you want to delete this habit and all its history?')) return;
        try {
            await fetch(`/api/habits/${habitId}`, {
                method: 'DELETE'
            });
            closeModal();
            fetchHabits();
        } catch (err) {
            console.error('Failed to delete habit', err);
        }
    }

    // ---- Event Listeners ----
    prevWeekBtn.addEventListener('click', () => {
        currentWeekStart = addDays(currentWeekStart, -7);
        render();
    });

    nextWeekBtn.addEventListener('click', () => {
        currentWeekStart = addDays(currentWeekStart, 7);
        render();
    });

    todayBtn.addEventListener('click', () => {
        currentWeekStart = getMonday(new Date());
        render();
    });

    newHabitInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addHabit(newHabitInput.value);
            newHabitInput.value = '';
        }
    });

    addFirstHabitBtn.addEventListener('click', () => {
        addHabit(firstHabitInput.value);
        firstHabitInput.value = '';
    });
    
    firstHabitInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addHabit(firstHabitInput.value);
            firstHabitInput.value = '';
        }
    });

    // Modal Logic
    function openModal(habit) {
        modalHabitId.value = habit.id;
        modalHabitName.value = habit.name;
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
    }

    closeModalBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    saveHabitBtn.addEventListener('click', () => {
        const id = modalHabitId.value;
        const name = modalHabitName.value;
        renameHabit(id, name);
    });

    deleteHabitBtn.addEventListener('click', () => {
        const id = modalHabitId.value;
        deleteHabit(id);
    });

    // ---- Init ----
    fetchHabits();
});
