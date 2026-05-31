/**
 * AuraTracker — Premium RPG Productivity Sanctuary
 * Complete application logic, including Habits tracking, SMART Goals,
 * Base Room Customization, Mood Logging, Reflection Timeline,
 * and high-fidelity modular SVG vector rendering engines.
 */

// --- CORE SYSTEM STATES ---
let habits = [];
let currentFilter = 'all';
let calendarCurrentDate = new Date(); // Calendar navigation state
let activeInventoryTab = 'apparel';   // Inventory sidebar toggle state
let activeReflectionDate = new Date().toISOString().split('T')[0]; // reflection date

// --- RPG & MINDFULNESS DATABASE (WITH DEFAULTS) ---
let rpgState = {
  buddyName: "Aura Slime",
  level: 1,
  xp: 0,
  gold: 0, // Welcoming cash balance!
  inventory: [],
  equipped: {
    head: null,
    accessory: null,
    hand: null,
    back: null
  },
  roomInventory: [], // Purchased furniture ids
  roomPlaced: [],    // Currently placed furniture ids
  goals: [],         // SMART Goal objects
  moods: {},         // { "YYYY-MM-DD": "mood_id" }
  journals: {},      // { "YYYY-MM-DD": {wentWell, blockers, tomorrow} }
  questsClaimed: [], // quest claim history
  unlockedAchievements: []
};

// --- DATA CONFIGURATIONS ---

// Category Styling Configurations
const CATEGORY_CONFIG = {
  health: { color: '#10b981', theme: 'linear-gradient(135deg, #10b981, #059669)', border: '#059669', glow: 'rgba(16, 185, 129, 0.4)', label: 'Health & Body' },
  mind: { color: '#8b5cf6', theme: 'linear-gradient(135deg, #8b5cf6, #6366f1)', border: '#6366f1', glow: 'rgba(139, 92, 246, 0.4)', label: 'Mind & Soul' },
  work: { color: '#3b82f6', theme: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', border: '#1d4ed8', glow: 'rgba(59, 130, 246, 0.4)', label: 'Work & Focus' },
  finance: { color: '#f59e0b', theme: 'linear-gradient(135deg, #f59e0b, #d97706)', border: '#d97706', glow: 'rgba(245, 158, 11, 0.4)', label: 'Finance' },
  creative: { color: '#ec4899', theme: 'linear-gradient(135deg, #ec4899, #be185d)', border: '#be185d', glow: 'rgba(236, 72, 153, 0.4)', label: 'Creative & Hobby' }
};

// Shop Apparel Config
const SHOP_APPAREL = {
  shades: { id: 'shades', name: 'Cool Shades', cost: 100, slot: 'accessory', icon: '🕶️', desc: 'Sleek black sunglasses with glowing glare lines.' },
  bowtie: { id: 'bowtie', name: 'Red Bowtie', cost: 150, slot: 'accessory', icon: '🎀', desc: 'A dapper red neck bowtie for formal focus sessions.' },
  sword: { id: 'sword', name: 'Wooden Sword', cost: 220, slot: 'hand', icon: '🗡️', desc: 'A training sword to slice through procrastinating thoughts.' },
  wizard: { id: 'wizard', name: 'Wizard Hat', cost: 300, slot: 'head', icon: '🧙', desc: 'Unlock ancient focus spells and research powerups.' },
  shield: { id: 'shield', name: 'Royal Shield', cost: 350, slot: 'hand', icon: '🛡️', desc: 'Protects active daily streaks from being broken.' },
  wand: { id: 'wand', name: 'Star Wand', cost: 420, slot: 'hand', icon: '🪄', desc: 'Cast cosmic spells to vaporize early morning laziness.' },
  headphones: { id: 'headphones', name: 'DJ Headphones', cost: 500, slot: 'head', icon: '🎧', desc: 'Pump up some high-energy focus lo-fi beats.' },
  viking: { id: 'viking', name: 'Viking Helmet', cost: 600, slot: 'head', icon: '🪖', desc: 'Unleash your inner warrior against difficult milestones.' },
  crown: { id: 'crown', name: 'Hero Crown', cost: 750, slot: 'head', icon: '👑', desc: 'A solid gold royal crown set with precious rubies.' },
  wings: { id: 'wings', name: 'Fairy Wings', cost: 900, slot: 'back', icon: '🧚', desc: 'Translucent pink wings featuring visual flap flaps.' },
  angel: { id: 'angel', name: 'Angel Halo', cost: 1100, slot: 'head', icon: '😇', desc: 'A floating golden ring representing pure consistency.' },
  devil: { id: 'devil', name: 'Demon Wings', cost: 1500, slot: 'back', icon: '😈', desc: 'Sleek dark wings for highly focused late-night grind sessions.' }
};

// Shop Furniture Config
const SHOP_FURNITURE = {
  wallpaper_cyber: { id: 'wallpaper_cyber', name: 'Cyber Grid Walls', cost: 400, slot: 'wallpaper', icon: '🌌', desc: 'Cover your sanctuary walls in glowing cyberpunk gridlines.' },
  rug_cozy: { id: 'rug_cozy', name: 'Cozy Rug', cost: 150, slot: 'rug', icon: '🧶', desc: 'A soft, fluffy lavender rug placed directly beneath your pet.' },
  desk_gamer: { id: 'desk_gamer', name: 'Neon Battlestation', cost: 350, slot: 'desk', icon: '🖥️', desc: 'Dual glowing monitors and neon LED setups for maximum focus.' },
  plant_bonsai: { id: 'plant_bonsai', name: 'Zen Bonsai Tree', cost: 200, slot: 'plant', icon: '🪴', desc: 'Keeps the sanctuary air grounded, fresh, and zen-ready.' },
  arcade_retro: { id: 'arcade_retro', name: 'Retro Arcade', cost: 450, slot: 'arcade', icon: '🕹️', desc: 'Play pixelated retro classics during your streak breaks.' },
  lamp_lava: { id: 'lamp_lava', name: 'Bubble Lava Lamp', cost: 180, slot: 'lamp', icon: '🏮', desc: 'Emits peaceful colored light bubbles rising through cylinder glass.' }
};

// Centralized Shop reference mapping
const SHOP_ITEMS = { ...SHOP_APPAREL, ...SHOP_FURNITURE };

// Achievements Pre-set
const ACHIEVEMENT_LIST = {
  first_habit: { id: 'first_habit', title: 'First Spark', desc: 'Completed your first daily habit checklist item.', reward: 50, xpReward: 30, icon: '✨' },
  level_2: { id: 'level_2', title: 'Growing Strong', desc: 'Buddy Slime reached Level 2 benchmark.', reward: 75, xpReward: 50, icon: '📈' },
  gold_300: { id: 'gold_300', title: 'Gold Hoarder', desc: 'Accumulated 300 total gold coins.', reward: 120, xpReward: 70, icon: '💰' },
  buy_first: { id: 'buy_first', title: 'Decorator Starter', desc: 'Purchased your first shop item.', reward: 50, xpReward: 40, icon: '🛍️' },
  goal_complete: { id: 'goal_complete', title: 'Goal Crusher', desc: 'Successfully accomplished 1 SMART Goal.', reward: 150, xpReward: 100, icon: '🎯' }
};

// Seed Motivational Quotes
const MOTIVATIONAL_QUOTES = [
  "\"Your habits shape your future. Master them day by day.\"",
  "\"Success is the sum of small efforts, repeated day in and day out.\"",
  "\"We are what we repeatedly do. Excellence, then, is not an act, but a habit.\"",
  "\"It is not what we do once in a while that shapes our lives, but what we do consistently.\"",
  "\"A slight transition in your daily routine can construct a completely different future.\"",
  "\"Be patient with yourself. Self-growth is tender; it’s holy ground.\""
];

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initLocalStorage();
  setupEventListeners();
  updateAnalytics();
  
  // Workspace Redraws
  renderHabitsList();
  renderCalendar();
  renderContributionGrid();
  
  // RPG Workspace Redraws
  renderMascot();
  renderRoom();
  renderInventory();
  renderShop();
  renderQuests();
  renderAchievements();
  updateRPGUI();

  // Goals Workspace Redraws
  renderGoals();
  updateGoalsInsight();

  // Reflection Workspace Redraws
  setupReflectionTab();

  // Display quote
  const quoteEl = document.getElementById('motivational-quote');
  if (quoteEl) {
    const randomIdx = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    quoteEl.textContent = MOTIVATIONAL_QUOTES[randomIdx];
  }
});

function initLocalStorage() {
  const storedHabits = localStorage.getItem('auratracker_habits');
  if (storedHabits) {
    try { habits = JSON.parse(storedHabits); } catch (e) { habits = []; }
  }

  const storedRPG = localStorage.getItem('auratracker_rpg_state');
  if (storedRPG) {
    try {
      const parsed = JSON.parse(storedRPG);
      rpgState = { ...rpgState, ...parsed };
    } catch (e) {}
  }

  // Defensive fallbacks to ensure compatibility with all previous saves
  if (!Array.isArray(rpgState.inventory)) rpgState.inventory = [];
  if (!Array.isArray(rpgState.roomInventory)) rpgState.roomInventory = [];
  if (!Array.isArray(rpgState.roomPlaced)) rpgState.roomPlaced = [];
  if (!Array.isArray(rpgState.goals)) rpgState.goals = [];
  if (!Array.isArray(rpgState.questsClaimed)) rpgState.questsClaimed = [];
  if (!Array.isArray(rpgState.unlockedAchievements)) rpgState.unlockedAchievements = [];
  if (typeof rpgState.equipped !== 'object' || rpgState.equipped === null) {
    rpgState.equipped = { head: null, accessory: null, hand: null, back: null };
  }
  if (typeof rpgState.moods !== 'object' || rpgState.moods === null) rpgState.moods = {};
  if (typeof rpgState.journals !== 'object' || rpgState.journals === null) rpgState.journals = {};
}

function saveToStorage() {
  localStorage.setItem('auratracker_habits', JSON.stringify(habits));
  localStorage.setItem('auratracker_rpg_state', JSON.stringify(rpgState));
}

// --- EVENT ROUTING & DELEGATIONS ---
function setupEventListeners() {
  // Top 5-Tab workspace selectors
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabBtns.forEach(b => b.classList.remove('active'));
      const clickedBtn = e.currentTarget;
      clickedBtn.classList.add('active');
      
      const tabTarget = clickedBtn.getAttribute('data-tab');
      
      const contents = document.querySelectorAll('.tab-content');
      contents.forEach(content => content.classList.remove('active'));
      
      const targetContent = document.getElementById(`${tabTarget}-workspace`);
      if (targetContent) targetContent.classList.add('active');
      
      // Perform context specific redraws if needed
      if (tabTarget === 'rpg') {
        renderMascot();
        renderRoom();
      } else if (tabTarget === 'goals') {
        renderGoals();
        updateGoalsInsight();
      } else if (tabTarget === 'reflection') {
        setupReflectionTab();
      }
    });
  });

  // Modal addition triggers for Habits
  const addBtn = document.getElementById('add-habit-trigger');
  const emptyStateAddBtn = document.getElementById('empty-state-add-btn');
  const modal = document.getElementById('habit-modal');
  const closeBtn = document.getElementById('close-modal-btn');
  const cancelBtn = document.getElementById('cancel-modal-btn');
  const form = document.getElementById('habit-form');

  const openModal = () => {
    document.getElementById('modal-title').textContent = "Create New Habit";
    document.getElementById('edit-habit-id').value = "";
    form.reset();
    toggleDaysSelector();
    modal.classList.add('open');
  };

  const closeModal = () => { modal.classList.remove('open'); };

  if (addBtn) addBtn.addEventListener('click', openModal);
  if (emptyStateAddBtn) emptyStateAddBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

  const freqRadios = document.getElementsByName('habit-freq');
  freqRadios.forEach(radio => {
    radio.addEventListener('change', toggleDaysSelector);
  });

  form.addEventListener('submit', handleFormSubmit);

  // Category filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.getAttribute('data-filter');
      renderHabitsList();
    });
  });

  // Calendar
  const prevMonthBtn = document.getElementById('prev-month-btn');
  const nextMonthBtn = document.getElementById('next-month-btn');
  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
      renderCalendar();
    });
  }
  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
      renderCalendar();
    });
  }

  // Rename mascot trigger
  const renameBtn = document.getElementById('rename-buddy-trigger');
  if (renameBtn) {
    renameBtn.addEventListener('click', () => {
      const n = prompt("Rename your companion buddy:", rpgState.buddyName);
      if (n && n.trim()) {
        rpgState.buddyName = n.trim();
        saveToStorage();
        updateRPGUI();
        renderMascot();
      }
    });
  }

  // Reset database trigger
  const resetBtn = document.getElementById('reset-data-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm("Reset everything from scratch? This wipes your daily streaks, purchased furniture and gold!")) {
        localStorage.removeItem('auratracker_habits');
        localStorage.removeItem('auratracker_rpg_state');
        window.location.reload();
      }
    });
  }

  // Inventory clothing vs furniture backpack selectors
  const invTabBtns = document.querySelectorAll('.inventory-tab-btn');
  invTabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      invTabBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      
      const invTarget = e.currentTarget.getAttribute('data-inv-tab');
      activeInventoryTab = invTarget;
      
      const contentPanels = document.querySelectorAll('.inventory-tab-content');
      contentPanels.forEach(p => p.classList.remove('active'));
      
      const targetPanel = document.getElementById(`inv-tab-${invTarget}`);
      if (targetPanel) targetPanel.classList.add('active');
      renderInventory();
    });
  });

  // Modal addition triggers for SMART Goals
  const addGoalBtn = document.getElementById('add-goal-trigger');
  const emptyGoalAddBtn = document.getElementById('goals-empty-add-btn');
  const goalModal = document.getElementById('goal-modal');
  const closeGoalBtn = document.getElementById('close-goal-modal-btn');
  const cancelGoalBtn = document.getElementById('cancel-goal-modal-btn');
  const goalForm = document.getElementById('goal-form');

  const openGoalModal = () => {
    document.getElementById('goal-modal-title').textContent = "Create SMART Goal";
    document.getElementById('edit-goal-id').value = "";
    goalForm.reset();
    
    // Set default target date to 1 month from now
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    document.getElementById('goal-target-date').value = nextMonth.toISOString().split('T')[0];

    // Reset milestones builder
    const builder = document.getElementById('milestones-builder-container');
    builder.innerHTML = `
      <div class="milestone-builder-row">
        <input type="text" class="milestone-build-input" placeholder="e.g. Hit first 2kg lost" required>
        <button type="button" class="btn-remove-milestone" onclick="removeMilestoneRow(this)">&times;</button>
      </div>
    `;

    // Render linked habits options
    renderLinkedHabitsOptions();

    goalModal.classList.add('open');
  };

  const closeGoalModal = () => { goalModal.classList.remove('open'); };

  if (addGoalBtn) addGoalBtn.addEventListener('click', openGoalModal);
  if (emptyGoalAddBtn) emptyGoalAddBtn.addEventListener('click', openGoalModal);
  if (closeGoalBtn) closeGoalBtn.addEventListener('click', closeGoalModal);
  if (cancelGoalBtn) cancelGoalBtn.addEventListener('click', closeGoalModal);

  // Add milestone row event
  const addMilestoneBtn = document.getElementById('btn-add-milestone-row');
  if (addMilestoneBtn) {
    addMilestoneBtn.addEventListener('click', () => {
      const container = document.getElementById('milestones-builder-container');
      const row = document.createElement('div');
      row.className = 'milestone-builder-row';
      row.innerHTML = `
        <input type="text" class="milestone-build-input" placeholder="e.g. Write milestone task..." required>
        <button type="button" class="btn-remove-milestone" onclick="removeMilestoneRow(this)">&times;</button>
      `;
      container.appendChild(row);
    });
  }

  if (goalForm) goalForm.addEventListener('submit', handleGoalSubmit);
}

function removeMilestoneRow(buttonElement) {
  const row = buttonElement.parentElement;
  const container = document.getElementById('milestones-builder-container');
  if (container.children.length > 1) {
    row.remove();
  } else {
    alert("Goals must have at least one measurable milestone!");
  }
}

function toggleDaysSelector() {
  const freq = document.querySelector('input[name="habit-freq"]:checked').value;
  const daysSelector = document.getElementById('specific-days-selector');
  if (freq === 'specific') {
    daysSelector.classList.add('open');
  } else {
    daysSelector.classList.remove('open');
  }
}

// --- HABIT FORM SUBMISSIONS ---
function handleFormSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById('edit-habit-id').value;
  const name = document.getElementById('habit-name').value.trim();
  const desc = document.getElementById('habit-desc').value.trim();
  const category = document.getElementById('habit-category').value;
  const priority = document.getElementById('habit-priority').value;
  const frequency = document.querySelector('input[name="habit-freq"]:checked').value;
  
  let specificDays = [];
  if (frequency === 'everyday') {
    specificDays = [0, 1, 2, 3, 4, 5, 6];
  } else {
    const checkedBoxes = document.querySelectorAll('input[name="freq-days"]:checked');
    checkedBoxes.forEach(box => specificDays.push(parseInt(box.value)));
  }

  if (specificDays.length === 0) {
    alert("Please select at least one day!");
    return;
  }

  if (editId) {
    const habit = habits.find(h => h.id === editId);
    if (habit) {
      habit.name = name;
      habit.description = desc;
      habit.category = category;
      habit.priority = priority;
      habit.frequency = frequency;
      habit.specificDays = specificDays;
    }
  } else {
    const newHabit = {
      id: 'habit_' + Date.now(),
      name,
      description: desc,
      category,
      priority,
      frequency,
      specificDays,
      createdAt: new Date().toISOString().split('T')[0],
      history: []
    };
    habits.push(newHabit);
  }

  saveToStorage();
  document.getElementById('habit-modal').classList.remove('open');
  
  updateAnalytics();
  renderHabitsList();
  renderCalendar();
  renderContributionGrid();
  renderQuests();
}

// --- DYNAMIC RENDERING (HABITS BOARD) ---
function renderHabitsList() {
  const container = document.getElementById('habits-container');
  const emptyState = document.getElementById('empty-state');
  if (!container) return;

  const filtered = habits.filter(h => currentFilter === 'all' || h.category === currentFilter);
  
  const cardElements = container.querySelectorAll('.habit-card');
  cardElements.forEach(el => el.remove());

  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  const today = new Date();
  const weekDays = getDaysOfCurrentWeek(today);

  filtered.forEach(habit => {
    const cfg = CATEGORY_CONFIG[habit.category] || CATEGORY_CONFIG.health;
    
    const card = document.createElement('div');
    card.className = 'habit-card glass';
    card.setAttribute('style', `
      --habit-theme: ${cfg.theme};
      --habit-theme-border: ${cfg.color};
      --habit-theme-glow: ${cfg.glow};
    `);

    const streaks = calculateStreakStats(habit);

    let weeklyHTML = '';
    weekDays.forEach(dayInfo => {
      const isScheduled = habit.specificDays.includes(dayInfo.dayOfWeek);
      const isCompleted = habit.history.includes(dayInfo.dateStr);
      
      let dayClass = 'weekly-day';
      if (!isScheduled) dayClass += ' inactive';
      else if (isCompleted) dayClass += ' completed';
      else dayClass += ' active';

      weeklyHTML += `
        <div class="${dayClass}" data-date="${dayInfo.dateStr}" data-id="${habit.id}">
          <span class="day-label">${dayInfo.label}</span>
          <div class="day-bubble" ${isScheduled ? `onclick="event.stopPropagation(); toggleHabitCompletion('${habit.id}', '${dayInfo.dateStr}', this)"` : ''}>
            ${isCompleted ? '✓' : dayInfo.dayOfMonth}
          </div>
        </div>
      `;
    });

    card.innerHTML = `
      <div class="habit-card-header">
        <div class="habit-details">
          <span class="habit-category-badge">${cfg.label}</span>
          <h3 class="habit-card-title">${escapeHTML(habit.name)}</h3>
          ${habit.description ? `<p class="habit-card-desc">${escapeHTML(habit.description)}</p>` : ''}
        </div>
      </div>
      
      <div class="habit-weekly-tracker">
        ${weeklyHTML}
      </div>

      <div class="habit-card-footer">
        <div class="streak-tag">
          <span>🔥</span> <span id="streak-val-${habit.id}">${streaks.current} day streak</span>
        </div>
        <div class="card-actions">
          <button class="card-btn" onclick="openEditModal('${habit.id}')" title="Edit Habit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="card-btn" onclick="deleteHabit('${habit.id}')" title="Delete Habit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

function renderCalendar() {
  const container = document.getElementById('calendar-grid-container');
  const titleEl = document.getElementById('calendar-month-year');
  if (!container || !titleEl) return;

  container.innerHTML = '';
  
  const year = calendarCurrentDate.getFullYear();
  const month = calendarCurrentDate.getMonth();
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  titleEl.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1);
  const startDayOfWeek = firstDay.getDay(); 
  
  const numDays = new Date(year, month + 1, 0).getDate();
  const prevMonthNumDays = new Date(year, month, 0).getDate();

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayVal = prevMonthNumDays - i;
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day other-month';
    dayDiv.textContent = dayVal;
    container.appendChild(dayDiv);
  }

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  for (let d = 1; d <= numDays; d++) {
    const currentDayDate = new Date(year, month, d);
    const dateStr = currentDayDate.toISOString().split('T')[0];
    
    const scheduledHabits = habits.filter(h => h.specificDays.includes(currentDayDate.getDay()));
    const completedOnDay = habits.filter(h => h.history.includes(dateStr));
    
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day';
    dayDiv.textContent = d;

    if (dateStr === todayStr) {
      dayDiv.classList.add('today');
    }

    if (scheduledHabits.length > 0) {
      const completedScheduled = scheduledHabits.filter(h => h.history.includes(dateStr));
      if (completedScheduled.length === scheduledHabits.length) {
        dayDiv.classList.add('completed-day');
      } else if (completedScheduled.length > 0) {
        dayDiv.classList.add('partial-day');
      }
    } else if (completedOnDay.length > 0) {
      dayDiv.classList.add('partial-day');
    }

    container.appendChild(dayDiv);
  }

  const totalGridCells = 42;
  const currentFilled = startDayOfWeek + numDays;
  const paddingNext = totalGridCells - currentFilled;
  
  for (let d = 1; d <= paddingNext; d++) {
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day other-month';
    dayDiv.textContent = d;
    container.appendChild(dayDiv);
  }
}

function renderContributionGrid() {
  const container = document.getElementById('contribution-grid-container');
  if (!container) return;

  container.innerHTML = '';
  
  const today = new Date();
  const dates = [];

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d);
  }

  dates.forEach(d => {
    const dateStr = d.toISOString().split('T')[0];
    const completedCount = habits.filter(h => h.history.includes(dateStr)).length;
    const totalCount = habits.filter(h => h.specificDays.includes(d.getDay())).length;
    
    let level = 0;
    if (completedCount > 0) {
      if (totalCount === 0) level = 1;
      else {
        const ratio = completedCount / totalCount;
        if (ratio <= 0.25) level = 1;
        else if (ratio <= 0.5) level = 2;
        else if (ratio <= 0.75) level = 3;
        else level = 4;
      }
    }

    const box = document.createElement('div');
    box.className = `contrib-box level-${level}`;
    
    const opt = { month: 'short', day: 'numeric' };
    const dateLabel = d.toLocaleDateString('en-US', opt);
    box.setAttribute('data-tooltip', `${completedCount} completed on ${dateLabel}`);
    
    container.appendChild(box);
  });
}

function updateAnalytics() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const dateStr = today.toISOString().split('T')[0];
  
  const todaysScheduled = habits.filter(h => h.specificDays.includes(dayOfWeek));
  const completedToday = todaysScheduled.filter(h => h.history.includes(dateStr));
  
  let rate = 0;
  if (todaysScheduled.length > 0) {
    rate = Math.round((completedToday.length / todaysScheduled.length) * 100);
  }

  const txtEl = document.getElementById('daily-progress-txt');
  const ringEl = document.getElementById('daily-progress-ring');
  if (txtEl) txtEl.textContent = `${rate}%`;
  
  if (ringEl) {
    const circumference = 144.5;
    const offset = circumference - (rate / 100) * circumference;
    ringEl.style.strokeDashoffset = offset;
  }

  const countEl = document.getElementById('active-habits-count');
  if (countEl) countEl.textContent = habits.length;

  const streakEl = document.getElementById('best-streak-count');
  if (streakEl) {
    let maxStreak = 0;
    habits.forEach(h => {
      const stats = calculateStreakStats(h);
      if (stats.longest > maxStreak) maxStreak = stats.longest;
    });
    streakEl.textContent = `${maxStreak} ${maxStreak === 1 ? 'day' : 'days'}`;
  }
}

// --- EVOLUTIONARY SYSTEM 1: PET EVOLUTION & SVG Mascot drawing ---
function renderMascot() {
  const container = document.getElementById('mascot-viewport');
  if (!container) return;

  const eq = rpgState.equipped;
  const lvl = rpgState.level;

  // Evolution configs
  let isTiny = lvl <= 5;
  let isArmored = lvl >= 6 && lvl <= 15;
  let isCosmic = lvl >= 16;

  // Generate dynamic space / starry nebula body gradient for Cosmic stage
  let radialGradBody = `
    <radialGradient id="slime-grad" cx="45%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#d8b4fe" />
      <stop offset="60%" stop-color="#a855f7" />
      <stop offset="100%" stop-color="#4c1d95" />
    </radialGradient>
  `;
  if (isCosmic) {
    radialGradBody = `
      <radialGradient id="slime-grad" cx="45%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#fed7aa" />
        <stop offset="35%" stop-color="#ec4899" />
        <stop offset="75%" stop-color="#6b21a8" />
        <stop offset="100%" stop-color="#1e1b4b" />
      </radialGradient>
    `;
  }

  let svgHTML = `<svg width="100%" height="100%" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${radialGradBody}
      
      <!-- Rosy Cheek Radial -->
      <radialGradient id="blush-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ff7b9a" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#ff7b9a" stop-opacity="0"/>
      </radialGradient>

      <!-- Golden Crown Gradient -->
      <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a" />
        <stop offset="50%" stop-color="#f59e0b" />
        <stop offset="100%" stop-color="#b45309" />
      </linearGradient>
      
      <!-- Magical Wing Gradient -->
      <linearGradient id="wing-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ff007f" stop-opacity="0.7"/>
        <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.3"/>
      </linearGradient>
    </defs>

    <!-- 1. BACK SLOT LAYER (WINGS) -->
    ${eq.back === 'wings' ? `
    <g class="wings-layer">
      <!-- Left Wing -->
      <path d="M 60 140 Q 10 110 20 80 Q 40 70 75 110 Q 30 140 60 140 Z" fill="url(#wing-grad)" filter="drop-shadow(0 0 8px rgba(255, 0, 127, 0.4))"/>
      <path d="M 60 145 Q 25 155 35 170 Q 55 170 70 140 Z" fill="url(#wing-grad)" opacity="0.8"/>
      <!-- Right Wing -->
      <path d="M 160 140 Q 210 110 200 80 Q 180 70 145 110 Q 190 140 160 140 Z" fill="url(#wing-grad)" filter="drop-shadow(0 0 8px rgba(255, 0, 127, 0.4))"/>
      <path d="M 160 145 Q 195 155 185 170 Q 165 170 150 140 Z" fill="url(#wing-grad)" opacity="0.8"/>
    </g>
    ` : ''}

    ${eq.back === 'devil' ? `
    <g class="wings-layer">
      <!-- Left Demon Wing -->
      <path d="M 60 140 C 20 120 0 160 10 130 C -5 100 30 90 70 120 C 50 135 60 140 60 140 Z" fill="#1e293b" stroke="#ef4444" stroke-width="1.5" filter="drop-shadow(0 0 8px rgba(239, 68, 68, 0.4))"/>
      <path d="M 50 145 C 30 150 20 160 40 160 C 45 155 50 145 50 145 Z" fill="#0f172a" />
      <!-- Right Demon Wing -->
      <path d="M 160 140 C 200 120 220 160 210 130 C 225 100 190 90 150 120 C 170 135 160 140 160 140 Z" fill="#1e293b" stroke="#ef4444" stroke-width="1.5" filter="drop-shadow(0 0 8px rgba(239, 68, 68, 0.4))"/>
      <path d="M 170 145 C 190 150 200 160 180 160 C 175 155 170 145 170 145 Z" fill="#0f172a" />
    </g>
    ` : ''}

    <!-- 2. COSMIC EVOLUTION STARDUST LAYER (Level 16+) -->
    ${isCosmic ? `
    <!-- Floating Galaxy Sparks -->
    <g style="animation: float-logo 3.5s ease-in-out infinite;">
      <circle cx="50" cy="90" r="3" fill="#fef08a" opacity="0.8" filter="drop-shadow(0 0 4px #fef08a)" />
      <circle cx="170" cy="85" r="2.5" fill="#fef08a" opacity="0.7" filter="drop-shadow(0 0 4px #fef08a)" />
      <circle cx="35" cy="140" r="2" fill="#fda4af" opacity="0.6" />
      <circle cx="185" cy="145" r="3" fill="#a7f3d0" opacity="0.8" filter="drop-shadow(0 0 4px #a7f3d0)" />
      <circle cx="100" cy="75" r="1.5" fill="#c084fc" opacity="0.9" />
    </g>
    ` : ''}

    <!-- 3. MASCOT CHARACTER BODY (Scale based on evolution) -->
    <g class="buddy-character-body" style="${isTiny ? 'transform: scale(0.9); transform-origin: bottom center;' : ''}">
      <!-- Bottom Shadow -->
      <ellipse cx="110" cy="180" rx="60" ry="12" fill="rgba(0, 0, 0, 0.25)" />

      <!-- Main Slime Blob Body -->
      <path d="M 50 160 
               C 35 150, 45 100, 110 100 
               C 175 100, 185 150, 170 160 
               C 160 170, 140 180, 110 180 
               C 80 180, 60 170, 50 160 Z" 
            fill="url(#slime-grad)" 
            stroke="${isCosmic ? '#fb7185' : 'rgba(255, 255, 255, 0.1)'}" 
            stroke-width="${isCosmic ? '3.5' : '2'}"
            filter="drop-shadow(0 4px 15px ${isCosmic ? 'rgba(236,72,153,0.45)' : 'rgba(139, 92, 246, 0.25)'})" />

      <!-- COSMIC SPARKS INSIDE SLIME BODY (Level 16+) -->
      ${isCosmic ? `
      <circle cx="95" cy="120" r="2.5" fill="white" opacity="0.75" />
      <circle cx="125" cy="115" r="1.5" fill="white" opacity="0.9" />
      <circle cx="80" cy="150" r="3" fill="#fed7aa" opacity="0.6" />
      <circle cx="140" cy="148" r="2" fill="#e9d5ff" opacity="0.8" />
      ` : ''}

      <!-- ARMORED EVOLUTION SLIME PLATES (Level 6-15) -->
      ${isArmored ? `
      <!-- Left Steel Horn/Plate -->
      <path d="M 58 114 L 46 95 L 64 105 Z" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <circle cx="53" cy="103" r="1.2" fill="#cbd5e1" />
      <!-- Right Steel Horn/Plate -->
      <path d="M 162 114 L 174 95 L 156 105 Z" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <circle cx="167" cy="103" r="1.2" fill="#cbd5e1" />
      <!-- Small Armor Headpiece Plaque -->
      <polygon points="104,100 116,100 110,112" fill="#475569" stroke="#1e293b" stroke-width="1" />
      <circle cx="110" cy="104" r="1.5" fill="#f59e0b" />
      ` : ''}

      <!-- Rosy Cheeks -->
      <circle cx="75" cy="146" r="10" fill="url(#blush-grad)"/>
      <circle cx="145" cy="146" r="10" fill="url(#blush-grad)"/>

      <!-- Blinking Eyes -->
      <g class="buddy-eyes" fill="${isCosmic ? '#ffffff' : '#0f172a'}">
        <circle cx="85" cy="138" r="6" />
        <circle cx="135" cy="138" r="6" />
        <!-- Highlights -->
        ${!isCosmic ? `
        <circle cx="87" cy="135" r="2.2" fill="white" />
        <circle cx="137" cy="135" r="2.2" fill="white" />
        ` : ''}
      </g>

      <!-- Smiling Mouth -->
      <path d="M 106 148 Q 110 154 114 148" stroke="${isCosmic ? '#ffffff' : '#0f172a'}" stroke-width="2.5" stroke-linecap="round" fill="none" />
    </g>

    <!-- 4. ACCESSORY SLOT LAYER (SHADES / BOWTIE) -->
    ${eq.accessory === 'shades' ? `
    <g class="accessory-layer">
      <!-- Cool Shades Glasses -->
      <polygon points="68,132 104,132 100,146 76,146" fill="#0f172a" stroke="rgba(255,255,255,0.2)" stroke-width="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))" />
      <polygon points="116,132 152,132 144,146 120,146" fill="#0f172a" stroke="rgba(255,255,255,0.2)" stroke-width="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))" />
      <!-- Glass Bridge -->
      <rect x="102" y="134" width="16" height="3" fill="#0f172a" />
      <!-- White Glare Lines -->
      <line x1="72" y1="135" x2="88" y2="143" stroke="white" stroke-width="1.5" opacity="0.6" stroke-linecap="round" />
      <line x1="120" y1="135" x2="136" y2="143" stroke="white" stroke-width="1.5" opacity="0.6" stroke-linecap="round" />
    </g>
    ` : ''}

    ${eq.accessory === 'bowtie' ? `
    <g class="accessory-layer" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))">
      <!-- Bowtie wings -->
      <polygon points="110,166 92,156 92,176" fill="#ef4444" stroke="#b91c1c" stroke-width="1" />
      <polygon points="110,166 128,156 128,176" fill="#ef4444" stroke="#b91c1c" stroke-width="1" />
      <!-- Bowtie knot -->
      <circle cx="110" cy="166" r="4.5" fill="#991b1b" />
    </g>
    ` : ''}

    <!-- 5. HEAD SLOT LAYER -->
    ${eq.head === 'wizard' ? `
    <g class="head-layer" filter="drop-shadow(0 4px 8px rgba(0,0,0,0.3))">
      <!-- Wizard Hat Cone -->
      <path d="M 68 108 L 110 32 L 152 108 Z" fill="#1e1b4b" stroke="#312e81" stroke-width="2"/>
      <!-- Hat Rim -->
      <ellipse cx="110" cy="108" rx="48" ry="8" fill="#312e81"/>
      <ellipse cx="110" cy="108" rx="42" ry="5" fill="#4338ca"/>
      <!-- Gold Star Decorations -->
      <polygon points="105,62 107,66 111,66 108,69 109,73 105,71 101,73 102,69 99,66 103,66" fill="#f59e0b"/>
      <polygon points="120,80 121,83 124,83 122,85 123,88 120,87 117,88 118,85 116,83 119,83" fill="#f59e0b" opacity="0.8"/>
    </g>
    ` : ''}

    ${eq.head === 'crown' ? `
    <g class="head-layer" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.25))">
      <!-- Golden Crown Base -->
      <path d="M 75 106 
               L 70 85 L 90 95 L 110 80 L 130 95 L 150 85 
               L 145 106 Z" fill="url(#gold-grad)" stroke="#92400e" stroke-width="1.5" />
      <rect x="75" y="101" width="70" height="5" fill="#b45309" opacity="0.3" />
      <!-- Jewels -->
      <circle cx="71" cy="85" r="2.5" fill="#ef4444" />
      <circle cx="110" cy="80" r="3.5" fill="#3b82f6" />
      <circle cx="149" cy="85" r="2.5" fill="#ef4444" />
      <circle cx="110" cy="98" r="2.2" fill="#10b981" />
    </g>
    ` : ''}

    ${eq.head === 'headphones' ? `
    <g class="head-layer" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.3))">
      <!-- Headband -->
      <path d="M 72 135 A 42 42 0 0 1 148 135" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linecap="round" />
      <!-- Left Cup -->
      <rect x="64" y="126" width="12" height="22" rx="6" fill="#1e3a8a" stroke="#3b82f6" stroke-width="1.5" />
      <circle cx="70" cy="137" r="3" fill="#60a5fa" />
      <!-- Right Cup -->
      <rect x="144" y="126" width="12" height="22" rx="6" fill="#1e3a8a" stroke="#3b82f6" stroke-width="1.5" />
      <circle cx="150" cy="137" r="3" fill="#60a5fa" />
    </g>
    ` : ''}

    ${eq.head === 'viking' ? `
    <g class="head-layer" filter="drop-shadow(0 4px 8px rgba(0,0,0,0.35))">
      <!-- Helmet Dome -->
      <path d="M 74 114 A 36 36 0 0 1 146 114 Z" fill="#64748b" stroke="#475569" stroke-width="2" />
      <rect x="107" y="112" width="6" height="12" fill="#475569" />
      <!-- Left Horn -->
      <path d="M 76 102 C 60 90, 56 70, 48 76 C 54 85, 68 96, 76 102 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />
      <!-- Right Horn -->
      <path d="M 144 102 C 160 90, 164 70, 172 76 C 166 85, 152 96, 144 102 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />
      <!-- Horn gold bands -->
      <rect x="74" y="98" width="4" height="6" fill="#f59e0b" transform="rotate(-20 74 98)" />
      <rect x="142" y="98" width="4" height="6" fill="#f59e0b" transform="rotate(20 142 98)" />
    </g>
    ` : ''}

    ${eq.head === 'angel' ? `
    <g class="head-layer" style="animation: float-logo 2.5s ease-in-out infinite;">
      <!-- Halo ring -->
      <ellipse cx="110" cy="74" rx="26" ry="6" fill="none" stroke="#fef08a" stroke-width="4.5" filter="drop-shadow(0 0 8px rgba(254, 240, 138, 0.8))" />
      <line x1="95" y1="78" x2="98" y2="100" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
      <line x1="125" y1="78" x2="122" y2="100" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
    </g>
    ` : ''}

    <!-- 6. HAND SLOT LAYER -->
    ${eq.hand === 'wand' ? `
    <g class="hand-layer">
      <!-- Star Wand Shaft -->
      <line x1="150" y1="155" x2="182" y2="105" stroke="#b45309" stroke-width="4.5" stroke-linecap="round" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))" />
      <!-- Star Tip -->
      <g filter="drop-shadow(0 0 10px rgba(245,158,11,0.6))">
        <polygon points="182,105 186,97 195,97 188,92 191,83 182,88 173,83 176,92 169,97 178,97" fill="url(#gold-grad)"/>
      </g>
    </g>
    ` : ''}

    ${eq.hand === 'sword' ? `
    <g class="hand-layer">
      <!-- Sword Handle/Hilt -->
      <line x1="145" y1="152" x2="158" y2="139" stroke="#78350f" stroke-width="6" stroke-linecap="round" />
      <!-- Steel Crossguard -->
      <line x1="144" y1="137" x2="162" y2="148" stroke="#d1d5db" stroke-width="4.5" stroke-linecap="round" />
      <!-- Sword Blade -->
      <line x1="154" y1="143" x2="188" y2="100" stroke="#f1f5f9" stroke-width="7" stroke-linecap="round" filter="drop-shadow(0 2px 6px rgba(0,0,0,0.4))" />
      <line x1="156" y1="141" x2="186" y2="102" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" />
    </g>
    ` : ''}

    ${eq.hand === 'shield' ? `
    <g class="hand-layer" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.35))">
      <!-- Blue Shield Base -->
      <path d="M 45 130 C 58 130 68 135 68 150 C 68 165 45 178 45 178 C 45 178 22 165 22 150 C 22 135 32 130 45 130 Z" fill="#1d4ed8" stroke="#f59e0b" stroke-width="2" />
      <!-- Golden Inlay Cross -->
      <line x1="45" y1="135" x2="45" y2="170" stroke="#f59e0b" stroke-width="2" opacity="0.8" />
      <line x1="28" y1="148" x2="62" y2="148" stroke="#f59e0b" stroke-width="2" opacity="0.8" />
    </g>
    ` : ''}
  </svg>`;

  container.innerHTML = svgHTML;
}

// --- EVOLUTIONARY SYSTEM 2: ROOM DECORATION RENDERER ---
function renderRoom() {
  const roomEl = document.getElementById('aura-room-viewport');
  if (!roomEl) return;

  // Clear previous decor
  const items = roomEl.querySelectorAll('.decor-item');
  items.forEach(i => i.remove());

  // Set Wallpaper style
  roomEl.className = 'aura-room-viewport';
  if (rpgState.roomPlaced.includes('wallpaper_cyber')) {
    roomEl.classList.add('wallpaper-cyber');
  }

  // Draw placed furniture decors
  rpgState.roomPlaced.forEach(itemId => {
    if (itemId === 'wallpaper_cyber') return; // Handled as background class

    const item = SHOP_FURNITURE[itemId];
    if (!item) return;

    const div = document.createElement('div');
    div.className = `decor-item ${item.slot}`;
    
    // Draw item SVGs dynamically to prevent external files download
    let innerHTML = '';
    if (item.id === 'rug_cozy') {
      innerHTML = `<svg width="100%" height="100%" viewBox="0 0 220 50">
        <ellipse cx="110" cy="25" rx="100" ry="20" fill="#6d28d9" opacity="0.4" stroke="#a855f7" stroke-width="2" />
        <ellipse cx="110" cy="25" rx="85" ry="14" fill="#581c87" opacity="0.5" />
      </svg>`;
    } else if (item.id === 'desk_gamer') {
      innerHTML = `<svg width="100%" height="100%" viewBox="0 0 100 90">
        <!-- Desk Table -->
        <rect x="10" y="55" width="80" height="8" rx="2" fill="#0f172a" stroke="#3b82f6" stroke-width="1.5" />
        <line x1="20" y1="63" x2="20" y2="88" stroke="#3b82f6" stroke-width="3" />
        <line x1="80" y1="63" x2="80" y2="88" stroke="#3b82f6" stroke-width="3" />
        <!-- Neon LED computer double screens -->
        <rect x="15" y="25" width="32" height="22" rx="3" fill="#1e293b" stroke="#60a5fa" stroke-width="2" />
        <rect x="18" y="28" width="26" height="16" fill="#172554" />
        <!-- Code graphics -->
        <line x1="21" y1="32" x2="35" y2="32" stroke="#34d399" stroke-width="1.5" />
        <line x1="21" y1="37" x2="30" y2="37" stroke="#60a5fa" stroke-width="1.5" />
        
        <rect x="52" y="25" width="32" height="22" rx="3" fill="#1e293b" stroke="#60a5fa" stroke-width="2" />
        <rect x="55" y="28" width="26" height="16" fill="#172554" />
        <!-- Analytics graphics -->
        <path d="M58 40 L64 33 L70 36 L78 30" fill="none" stroke="#f43f5e" stroke-width="2" />
        
        <!-- Screen Stands -->
        <rect x="29" y="47" width="4" height="8" fill="#475569" />
        <rect x="66" y="47" width="4" height="8" fill="#475569" />
        <!-- Glowing keyboard -->
        <rect x="35" y="52" width="30" height="2" fill="#ec4899" filter="drop-shadow(0 0 4px #ec4899)" />
      </svg>`;
    } else if (item.id === 'plant_bonsai') {
      innerHTML = `<svg width="100%" height="100%" viewBox="0 0 60 80">
        <!-- Pot -->
        <polygon points="12,65 48,65 42,78 18,78" fill="#3f3f46" stroke="#18181b" stroke-width="1.5" />
        <!-- Trunk -->
        <path d="M 30 65 Q 22 45 35 38 T 28 22" fill="none" stroke="#78350f" stroke-width="5.5" stroke-linecap="round" />
        <!-- Foliage -->
        <circle cx="28" cy="18" r="12" fill="#15803d" opacity="0.9" />
        <circle cx="38" cy="32" r="9" fill="#166534" opacity="0.85" />
        <circle cx="22" cy="38" r="7" fill="#14532d" opacity="0.8" />
        <!-- Sakura flowers sparkles -->
        <circle cx="28" cy="14" r="2" fill="#f472b6" />
        <circle cx="36" cy="30" r="1.5" fill="#f472b6" />
      </svg>`;
    } else if (item.id === 'arcade_retro') {
      innerHTML = `<svg width="100%" height="100%" viewBox="0 0 65 115">
        <!-- Cabinet body -->
        <polygon points="10,110 55,110 50,15 15,15" fill="#111827" stroke="#ec4899" stroke-width="2" />
        <rect x="18" y="22" width="29" height="30" fill="#030712" stroke="#a855f7" stroke-width="1.5" />
        <!-- Active game screen -->
        <circle cx="32" cy="34" r="4" fill="#f59e0b" filter="drop-shadow(0 0 6px #f59e0b)"/>
        <path d="M 24 45 Q 32 40 40 45" fill="none" stroke="#10b981" stroke-width="2" />
        <!-- Joysticks controls -->
        <rect x="14" y="58" width="37" height="8" fill="#1f2937" />
        <circle cx="25" cy="56" r="3" fill="#ef4444" />
        <line x1="25" y1="56" x2="25" y2="59" stroke="#9ca3af" stroke-width="2" />
        <!-- Coin slot lights -->
        <rect x="28" y="80" width="8" height="12" fill="#0f172a" />
        <rect x="31" y="82" width="2" height="6" fill="#f59e0b" />
      </svg>`;
    } else if (item.id === 'lamp_lava') {
      innerHTML = `<svg width="100%" height="100%" viewBox="0 0 45 110">
        <!-- Base stand -->
        <polygon points="10,90 35,90 28,105 17,105" fill="#334155" stroke="#1e293b" stroke-width="1.5" />
        <!-- Cap -->
        <polygon points="17,15 28,15 25,28 20,28" fill="#334155" />
        <!-- Glass Tube -->
        <rect x="16" y="28" width="13" height="62" rx="4" fill="rgba(244,63,94,0.15)" stroke="#334155" stroke-width="1.5" />
        <!-- Lava rising bubbles -->
        <g filter="drop-shadow(0 0 8px #f43f5e)">
          <circle cx="22" cy="45" r="4.5" fill="#f43f5e" />
          <circle cx="23" cy="75" r="3" fill="#f43f5e" />
          <ellipse cx="22.5" cy="84" rx="5" ry="3" fill="#f43f5e" />
        </g>
      </svg>`;
    }

    div.innerHTML = innerHTML;
    roomEl.appendChild(div);
  });

  // Re-append mascot viewport so it sits on top of back rugs/lamps
  const mascotViewport = document.getElementById('mascot-viewport');
  if (mascotViewport) {
    roomEl.appendChild(mascotViewport);
  }
}

// --- EVOLUTIONARY SYSTEM 3: SMART GOAL SYSTEM ---

// Render Link Habits inside SMART Goal Add form modal
function renderLinkedHabitsOptions() {
  const container = document.getElementById('habits-linking-container');
  if (!container) return;

  container.innerHTML = '';
  if (habits.length === 0) {
    container.innerHTML = `<p style="font-size: 0.8rem; color: var(--text-muted);">No habits created yet. Build some habits first so you can link them here!</p>`;
    return;
  }

  habits.forEach(h => {
    const label = document.createElement('label');
    label.className = 'link-habit-option';
    label.innerHTML = `
      <input type="checkbox" value="${h.id}" name="goal-linked-habs">
      <span>${escapeHTML(h.name)} (${CATEGORY_CONFIG[h.category]?.label || 'General'})</span>
    `;
    container.appendChild(label);
  });
}

// Goals submissions
function handleGoalSubmit(e) {
  e.preventDefault();
  
  const editId = document.getElementById('edit-goal-id').value;
  const title = document.getElementById('goal-name').value.trim();
  const desc = document.getElementById('goal-desc').value.trim();
  const category = document.getElementById('goal-category').value;
  const targetDate = document.getElementById('goal-target-date').value;

  // Compile milestones list
  const milestoneInputs = document.querySelectorAll('.milestone-build-input');
  let milestones = [];
  milestoneInputs.forEach((input, index) => {
    const txt = input.value.trim();
    if (txt) {
      milestones.push({
        id: `milestone_${Date.now()}_${index}`,
        text: txt,
        completed: false
      });
    }
  });

  // Compile linked habits
  const checkedHabits = document.querySelectorAll('input[name="goal-linked-habs"]:checked');
  let linkedHabits = [];
  checkedHabits.forEach(box => linkedHabits.push(box.value));

  if (editId) {
    const goal = rpgState.goals.find(g => g.id === editId);
    if (goal) {
      goal.title = title;
      goal.description = desc;
      goal.category = category;
      goal.targetDate = targetDate;
      // Merge milestones carefully to preserve completed ones
      milestones.forEach(mNew => {
        const existing = goal.milestones.find(mOld => mOld.text.toLowerCase() === mNew.text.toLowerCase());
        if (existing) mNew.completed = existing.completed;
      });
      goal.milestones = milestones;
      goal.linkedHabits = linkedHabits;
    }
  } else {
    const newGoal = {
      id: `goal_${Date.now()}`,
      title,
      description: desc,
      category,
      targetDate,
      milestones,
      linkedHabits,
      goldReward: 80,
      xpReward: 80,
      completed: false
    };
    rpgState.goals.push(newGoal);
  }

  saveToStorage();
  document.getElementById('goal-modal').classList.remove('open');
  
  renderGoals();
  updateGoalsInsight();
}

// Render Goals board
function renderGoals() {
  const container = document.getElementById('goals-container');
  const emptyState = document.getElementById('goals-empty-state');
  if (!container) return;

  // Clear previous cards
  const cards = container.querySelectorAll('.goal-card');
  cards.forEach(c => c.remove());

  const activeGoals = rpgState.goals || [];
  if (activeGoals.length === 0) {
    emptyState.style.display = 'flex';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  activeGoals.forEach(goal => {
    const cfg = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.health;
    
    // Calculate Goal Progress ratio
    // Progress = (Milestone Checkboxes Completion % + Linked Habits Completion %) / 2
    // Let's calculate milestone pct
    const completedMilestones = goal.milestones.filter(m => m.completed).length;
    const milestonePct = goal.milestones.length > 0 ? (completedMilestones / goal.milestones.length) * 100 : 0;

    // Calculate linked habits completion pct
    let habitPct = 0;
    if (goal.linkedHabits.length > 0) {
      let totalScheduled = 0;
      let totalCompleted = 0;
      
      goal.linkedHabits.forEach(habitId => {
        const h = habits.find(x => x.id === habitId);
        if (h) {
          // Average completion rate of this habit across its lifetime
          const daysExisted = Math.ceil((new Date() - new Date(h.createdAt)) / (1000 * 60 * 60 * 24)) + 1;
          // Count total expected scheduled days
          let expectedDays = 0;
          for (let i = 0; i < daysExisted; i++) {
            const checkD = new Date(h.createdAt);
            checkD.setDate(checkD.getDate() + i);
            if (h.specificDays.includes(checkD.getDay())) expectedDays++;
          }
          
          totalScheduled += expectedDays > 0 ? expectedDays : 1;
          totalCompleted += h.history.length;
        }
      });

      habitPct = totalScheduled > 0 ? (totalCompleted / totalScheduled) * 100 : 0;
    }

    // Combined goal progress metric
    let overallProgress = 0;
    if (goal.milestones.length > 0 && goal.linkedHabits.length > 0) {
      overallProgress = Math.round((milestonePct + habitPct) / 2);
    } else if (goal.milestones.length > 0) {
      overallProgress = Math.round(milestonePct);
    } else if (goal.linkedHabits.length > 0) {
      overallProgress = Math.round(habitPct);
    }

    // Auto mark goal complete once progress hits 100%
    if (overallProgress >= 100 && !goal.completed) {
      goal.completed = true;
      addGold(goal.goldReward);
      addXP(goal.xpReward);
      
      // Unlock goal crusher achievement
      unlockAchievement('goal_complete');
      saveToStorage();
    }

    const card = document.createElement('div');
    card.className = `goal-card ${goal.completed ? 'goal-completed' : ''}`;
    card.setAttribute('style', `
      --goal-color: ${cfg.color};
      --goal-glow: ${cfg.glow};
    `);

    // Build milestone HTML elements
    let milestoneHTML = '';
    goal.milestones.forEach(m => {
      milestoneHTML += `
        <div class="milestone-item ${m.completed ? 'checked' : ''}" onclick="toggleMilestoneCheck('${goal.id}', '${m.id}')">
          <div class="milestone-checkbox">
            ${m.completed ? '✓' : ''}
          </div>
          <span>${escapeHTML(m.text)}</span>
        </div>
      `;
    });

    // Build linked habit tags
    let habitsHTML = '';
    goal.linkedHabits.forEach(hId => {
      const h = habits.find(x => x.id === hId);
      if (h) {
        habitsHTML += `<span class="linked-habit-badge">🔗 ${escapeHTML(h.name)}</span>`;
      }
    });

    card.innerHTML = `
      <div class="goal-header">
        <div class="goal-title-area">
          <span class="goal-badge">${cfg.label}</span>
          <h3 class="goal-card-title">${escapeHTML(goal.title)}</h3>
          <span class="goal-target-lbl">🎯 Target: ${formatGoalDate(goal.targetDate)}</span>
        </div>
        <button class="card-btn" onclick="deleteGoal('${goal.id}')" title="Delete Goal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        </button>
      </div>

      ${goal.description ? `<p class="goal-card-desc">${escapeHTML(goal.description)}</p>` : ''}

      <div class="goal-progress-section">
        <div class="goal-progress-header">
          <span>Goal Progress</span>
          <span>${overallProgress}%</span>
        </div>
        <div class="goal-progress-bar-bg">
          <div class="goal-progress-fill" style="width: ${overallProgress}%"></div>
        </div>
      </div>

      <div class="goal-milestones-checklist">
        ${milestoneHTML}
      </div>

      ${habitsHTML ? `
      <div class="goal-linked-habits">
        ${habitsHTML}
      </div>
      ` : ''}
    `;

    container.appendChild(card);
  });
}

function toggleMilestoneCheck(goalId, milestoneId) {
  const goal = rpgState.goals.find(g => g.id === goalId);
  if (!goal) return;

  const milestone = goal.milestones.find(m => m.id === milestoneId);
  if (!milestone) return;

  milestone.completed = !milestone.completed;
  
  // Play chime
  const soundEnabled = document.getElementById('sound-toggle').checked;
  if (soundEnabled && milestone.completed) playSuccessChime();

  saveToStorage();
  renderGoals();
  updateGoalsInsight();
}

function deleteGoal(goalId) {
  if (confirm("Delete this strategic goal? This cannot be undone.")) {
    rpgState.goals = rpgState.goals.filter(g => g.id !== goalId);
    saveToStorage();
    renderGoals();
    updateGoalsInsight();
  }
}

function updateGoalsInsight() {
  const container = document.getElementById('goal-stats-breakdown-container');
  if (!container) return;

  const activeGoals = rpgState.goals || [];
  const completed = activeGoals.filter(g => g.completed).length;

  container.innerHTML = `
    <div class="goal-stat-item">
      <span class="goal-stat-lbl">Active Goals</span>
      <span class="goal-stat-val">${activeGoals.length}</span>
    </div>
    <div class="goal-stat-item">
      <span class="goal-stat-lbl">Accomplished Goals</span>
      <span class="goal-stat-val" style="color: #10b981;">${completed}</span>
    </div>
  `;
}

// --- EVOLUTIONARY SYSTEM 4: MOOD & REFLECTION JOURNAL ---
function setupReflectionTab() {
  // Set date heading
  const dateEl = document.getElementById('journal-active-date');
  if (dateEl) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('en-US', options);
  }

  // Set active mood highlight
  const todayStr = new Date().toISOString().split('T')[0];
  const loggedMood = rpgState.moods[todayStr];
  
  const moodBtns = document.querySelectorAll('.mood-btn');
  moodBtns.forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-mood') === loggedMood) {
      btn.classList.add('active');
    }

    // Set click handler
    btn.onclick = (e) => {
      moodBtns.forEach(b => b.classList.remove('active'));
      const activeBtn = e.currentTarget;
      activeBtn.classList.add('active');
      
      const moodVal = activeBtn.getAttribute('data-mood');
      rpgState.moods[todayStr] = moodVal;
      
      const soundEnabled = document.getElementById('sound-toggle').checked;
      if (soundEnabled) playSuccessChime();

      saveToStorage();
      renderReflectionTimeline();
      updateMindfulnessInsights();
    };
  });

  // Pre-fill journal textareas if logged today
  const loggedJournal = rpgState.journals[todayStr];
  const wentWellInput = document.getElementById('journal-went-well');
  const blockersInput = document.getElementById('journal-blockers');
  const tomorrowInput = document.getElementById('journal-tomorrow');

  if (loggedJournal) {
    wentWellInput.value = loggedJournal.wentWell || '';
    blockersInput.value = loggedJournal.blockers || '';
    tomorrowInput.value = loggedJournal.tomorrow || '';
  } else {
    wentWellInput.value = '';
    blockersInput.value = '';
    tomorrowInput.value = '';
  }

  // Set form submit
  const journalForm = document.getElementById('journal-form');
  journalForm.onsubmit = (e) => {
    e.preventDefault();
    rpgState.journals[todayStr] = {
      wentWell: wentWellInput.value.trim(),
      blockers: blockersInput.value.trim(),
      tomorrow: tomorrowInput.value.trim()
    };
    saveToStorage();
    alert("Daily Reflection saved persistently!");
    renderReflectionTimeline();
  };

  // Render Sidebar insights
  renderReflectionTimeline();
  updateMindfulnessInsights();
}

function renderReflectionTimeline() {
  const container = document.getElementById('journal-timeline-container');
  if (!container) return;

  container.innerHTML = '';

  const journalDates = Object.keys(rpgState.journals).sort((a,b) => new Date(b) - new Date(a));
  if (journalDates.length === 0) {
    container.innerHTML = `<p style="font-size: 0.8rem; color: var(--text-muted); font-style: italic;">No reflection entries logged yet.</p>`;
    return;
  }

  journalDates.forEach(dateStr => {
    const j = rpgState.journals[dateStr];
    const m = rpgState.moods[dateStr];
    
    const moodEmojis = { tired: '😴', normal: '😐', energetic: '⚡', sad: '😔', motivated: '🔥' };
    const emoji = moodEmojis[m] || '📝';

    const card = document.createElement('div');
    card.className = 'timeline-card glass';

    const opt = { month: 'short', day: 'numeric', year: 'numeric' };
    const dateLabel = new Date(dateStr).toLocaleDateString('en-US', opt);

    card.innerHTML = `
      <div class="timeline-header">
        <span class="timeline-date">${dateLabel}</span>
        ${m ? `<span class="timeline-mood-badge" title="Logged Mood">${emoji}</span>` : ''}
      </div>
      <div class="timeline-reflections">
        ${j.wentWell ? `<div class="timeline-ref-row"><strong>Wins</strong><span>${escapeHTML(j.wentWell)}</span></div>` : ''}
        ${j.blockers ? `<div class="timeline-ref-row"><strong>Obstacles</strong><span>${escapeHTML(j.blockers)}</span></div>` : ''}
        ${j.tomorrow ? `<div class="timeline-ref-row"><strong>Tomorrow Focus</strong><span>${escapeHTML(j.tomorrow)}</span></div>` : ''}
      </div>
    `;

    container.appendChild(card);
  });
}

function updateMindfulnessInsights() {
  const container = document.getElementById('mindfulness-insight-box');
  if (!container) return;

  // Extract correlation stats
  // Check if work habits completed correlate with 'motivated' or 'energetic' moods
  const dates = Object.keys(rpgState.moods);
  if (dates.length < 2) {
    container.innerHTML = `<p class="insight-loading">Checking history logs... Complete reflections over multiple days to unlock self-awareness insights.</p>`;
    return;
  }

  let workCompletedDays = 0;
  let workCompletedAndMotivatedDays = 0;

  dates.forEach(dateStr => {
    const mood = rpgState.moods[dateStr];
    const completedWork = habits.some(h => h.category === 'work' && h.history.includes(dateStr));
    
    if (completedWork) {
      workCompletedDays++;
      if (mood === 'motivated' || mood === 'energetic') {
        workCompletedAndMotivatedDays++;
      }
    }
  });

  let pct = workCompletedDays > 0 ? Math.round((workCompletedAndMotivatedDays / workCompletedDays) * 100) : 0;

  if (workCompletedDays > 0 && pct > 40) {
    container.innerHTML = `
      <div class="insight-correlation-item">
        <p>💡 <strong>Habit Correlation AI:</strong></p>
        <p>On days you completed <span class="insight-bold-highlight">Work & Focus</span> habits, you logged a <span class="insight-bold-highlight">Motivated/Energetic</span> state <span class="insight-bold-highlight">${pct}%</span> of the time!</p>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="insight-correlation-item">
        <p>💡 <strong>Daily Self-Reflection:</strong></p>
        <p>"Consistency is not about perfection; it is about showing up. Reflecting on your blockers builds active resilience."</p>
      </div>
    `;
  }
}

// --- COSMIC SHOP RENDERER (Apparel & Furniture split) ---
function renderShop() {
  const apparelShop = document.getElementById('apparel-shop-container');
  const furnitureShop = document.getElementById('furniture-shop-container');
  
  if (apparelShop) {
    apparelShop.innerHTML = '';
    Object.values(SHOP_APPAREL).forEach(item => {
      const isOwned = rpgState.inventory.includes(item.id);
      const canAfford = rpgState.gold >= item.cost;
      
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-icon">${item.icon}</div>
          <div class="shop-text">
            <span class="shop-name">${item.name}</span>
            <span class="shop-desc">${item.desc}</span>
            <span class="shop-price">🪙 ${item.cost} Gold</span>
          </div>
        </div>
        <button class="btn-buy ${isOwned ? 'owned' : ''}" 
                ${isOwned ? 'disabled' : ''} 
                ${!isOwned && !canAfford ? 'disabled' : ''} 
                onclick="buyApparelItem('${item.id}')">
          ${isOwned ? 'Owned' : 'Buy'}
        </button>
      `;
      apparelShop.appendChild(div);
    });
  }

  if (furnitureShop) {
    furnitureShop.innerHTML = '';
    Object.values(SHOP_FURNITURE).forEach(item => {
      const isOwned = rpgState.roomInventory.includes(item.id);
      const canAfford = rpgState.gold >= item.cost;
      
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-icon">${item.icon}</div>
          <div class="shop-text">
            <span class="shop-name">${item.name}</span>
            <span class="shop-desc">${item.desc}</span>
            <span class="shop-price">🪙 ${item.cost} Gold</span>
          </div>
        </div>
        <button class="btn-buy ${isOwned ? 'owned' : ''}" 
                ${isOwned ? 'disabled' : ''} 
                ${!isOwned && !canAfford ? 'disabled' : ''} 
                onclick="buyFurnitureItem('${item.id}')">
          ${isOwned ? 'Owned' : 'Buy'}
        </button>
      `;
      furnitureShop.appendChild(div);
    });
  }
}

// Purchase apparel
function buyApparelItem(itemId) {
  const item = SHOP_APPAREL[itemId];
  if (!item || rpgState.inventory.includes(item.id)) return;

  if (rpgState.gold < item.cost) {
    alert("Insufficient Gold!");
    return;
  }

  rpgState.gold -= item.cost;
  rpgState.inventory.push(item.id);

  // Play purchase fanfare sound
  const soundEnabled = document.getElementById('sound-toggle').checked;
  if (soundEnabled) playPurchaseFanfare();

  saveToStorage();
  renderShop();
  renderInventory();
  updateRPGUI();
  checkAchievements();
}

// Purchase furniture
function buyFurnitureItem(itemId) {
  const item = SHOP_FURNITURE[itemId];
  if (!item || rpgState.roomInventory.includes(item.id)) return;

  if (rpgState.gold < item.cost) {
    alert("Insufficient Gold!");
    return;
  }

  rpgState.gold -= item.cost;
  rpgState.roomInventory.push(item.id);

  const soundEnabled = document.getElementById('sound-toggle').checked;
  if (soundEnabled) playPurchaseFanfare();

  saveToStorage();
  renderShop();
  renderInventory();
  updateRPGUI();
  checkAchievements();
}

// Render owned items inside backpack
function renderInventory() {
  const apparelContainer = document.getElementById('apparel-inventory-container');
  const furnitureContainer = document.getElementById('furniture-inventory-container');

  if (activeInventoryTab === 'apparel' && apparelContainer) {
    apparelContainer.innerHTML = '';
    const owned = rpgState.inventory;
    
    if (owned.length === 0) {
      apparelContainer.innerHTML = `<div class="empty-inventory"><p>Your apparel wardrobe is empty. Buy hats/swords from the shop!</p></div>`;
      return;
    }

    owned.forEach(itemId => {
      const item = SHOP_APPAREL[itemId];
      if (!item) return;

      const isEquipped = rpgState.equipped[item.slot] === item.id;

      const slot = document.createElement('div');
      slot.className = `inventory-slot ${isEquipped ? 'equipped' : ''}`;
      slot.addEventListener('click', () => toggleEquipApparel(item.id));
      
      slot.innerHTML = `
        <span class="slot-icon">${item.icon}</span>
        <span class="slot-label">${item.name}</span>
        ${isEquipped ? `<div class="equipped-badge">✓</div>` : ''}
      `;
      apparelContainer.appendChild(slot);
    });
  }

  if (activeInventoryTab === 'furniture' && furnitureContainer) {
    furnitureContainer.innerHTML = '';
    const owned = rpgState.roomInventory;

    if (owned.length === 0) {
      furnitureContainer.innerHTML = `<div class="empty-inventory"><p>Your furniture backpack is empty. Buy decors from the shop!</p></div>`;
      return;
    }

    owned.forEach(itemId => {
      const item = SHOP_FURNITURE[itemId];
      if (!item) return;

      const isPlaced = rpgState.roomPlaced.includes(item.id);

      const slot = document.createElement('div');
      slot.className = `inventory-slot ${isPlaced ? 'equipped' : ''}`;
      slot.addEventListener('click', () => togglePlaceFurniture(item.id));

      slot.innerHTML = `
        <span class="slot-icon">${item.icon}</span>
        <span class="slot-label">${item.name}</span>
        ${isPlaced ? `<div class="equipped-badge">✓</div>` : ''}
      `;
      furnitureContainer.appendChild(slot);
    });
  }
}

function toggleEquipApparel(itemId) {
  const item = SHOP_APPAREL[itemId];
  if (!item || !rpgState.inventory.includes(item.id)) return;

  if (rpgState.equipped[item.slot] === item.id) {
    rpgState.equipped[item.slot] = null;
  } else {
    rpgState.equipped[item.slot] = item.id;
  }
  
  saveToStorage();
  renderInventory();
  renderMascot();
}

function togglePlaceFurniture(itemId) {
  const item = SHOP_FURNITURE[itemId];
  if (!item || !rpgState.roomInventory.includes(item.id)) return;

  const idx = rpgState.roomPlaced.indexOf(item.id);
  if (idx > -1) {
    rpgState.roomPlaced.splice(idx, 1);
  } else {
    // If it's a wallpaper/rug/desk/plant, replace existing of same slot
    const duplicates = rpgState.roomPlaced.filter(id => SHOP_FURNITURE[id]?.slot === item.slot);
    duplicates.forEach(dupId => {
      const dupIdx = rpgState.roomPlaced.indexOf(dupId);
      rpgState.roomPlaced.splice(dupIdx, 1);
    });

    rpgState.roomPlaced.push(item.id);
  }

  saveToStorage();
  renderInventory();
  renderRoom();
}

// --- QUESTS & ACHIEVEMENTS ---
function renderQuests() {
  const container = document.getElementById('quests-container');
  if (!container) return;

  container.innerHTML = '';
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  const completedTodayCount = habits.filter(h => h.history.includes(dateStr)).length;
  const healthMindCompleted = habits.some(h => h.history.includes(dateStr) && (h.category === 'health' || h.category === 'mind'));

  const questDefinitions = [
    { id: 'quest_1', title: 'Aura Spark', desc: 'Complete at least 1 habit checklist today.', target: 1, current: completedTodayCount, gold: 15, xp: 20 },
    { id: 'quest_2', title: 'Consistency Master', desc: 'Complete at least 3 habits checklist today.', target: 3, current: completedTodayCount, gold: 35, xp: 50 },
    { id: 'quest_3', title: 'Healthy Mind & Body', desc: 'Complete any Health or Mind habit checklist today.', target: 1, current: healthMindCompleted ? 1 : 0, gold: 20, xp: 30 }
  ];

  questDefinitions.forEach(q => {
    const isCompleted = q.current >= q.target;
    const isClaimed = rpgState.questsClaimed.includes(q.id);

    const div = document.createElement('div');
    div.className = `quest-item ${isCompleted ? 'completed' : ''}`;

    let pct = Math.min((q.current / q.target) * 100, 100);

    let actionButton = '';
    if (isClaimed) {
      actionButton = `<button class="btn-claim claimed" disabled>Claimed</button>`;
    } else if (isCompleted) {
      actionButton = `<button class="btn-claim" onclick="claimQuest('${q.id}', ${q.gold}, ${q.xp})">Claim Rewards</button>`;
    } else {
      actionButton = `
        <div class="quest-progress-bar-bg">
          <div class="quest-progress-fill" style="width: ${pct}%"></div>
        </div>
      `;
    }

    div.innerHTML = `
      <div class="quest-main">
        <div class="quest-info">
          <span class="quest-title">${q.title}</span>
          <span class="quest-desc">${q.desc}</span>
        </div>
        <span class="quest-reward">🪙 ${q.gold}g / ✨ ${q.xp}xp</span>
      </div>
      ${actionButton}
    `;
    container.appendChild(div);
  });
}

function claimQuest(questId, gold, xp) {
  if (rpgState.questsClaimed.includes(questId)) return;
  rpgState.questsClaimed.push(questId);
  
  const soundEnabled = document.getElementById('sound-toggle').checked;
  if (soundEnabled) playSuccessChime();

  addGold(gold);
  addXP(xp);

  saveToStorage();
  renderQuests();
}

function renderAchievements() {
  const container = document.getElementById('achievements-container');
  if (!container) return;

  container.innerHTML = '';
  Object.values(ACHIEVEMENT_LIST).forEach(a => {
    const isUnlocked = rpgState.unlockedAchievements.includes(a.id);
    const div = document.createElement('div');
    div.className = `achievement-item ${isUnlocked ? 'unlocked' : ''}`;
    div.innerHTML = `
      <div class="achievement-badge">${a.icon}</div>
      <div class="achievement-details">
        <span class="achievement-title">${a.title}</span>
        <span class="achievement-desc">${a.desc}</span>
        <span class="achievement-reward">Reward: 🪙 ${a.reward}g / ✨ ${a.xpReward}xp</span>
      </div>
    `;
    container.appendChild(div);
  });
}

function checkAchievements() {
  const ownedCount = rpgState.inventory.length + rpgState.roomInventory.length;
  const completedGoals = rpgState.goals.filter(g => g.completed).length;
  const anyHabit = habits.some(h => h.history.length > 0);

  if (anyHabit) unlockAchievement('first_habit');
  if (rpgState.level >= 2) unlockAchievement('level_2');
  if (rpgState.gold >= 300) unlockAchievement('gold_300');
  if (ownedCount >= 1) unlockAchievement('buy_first');
  if (completedGoals >= 1) unlockAchievement('goal_complete');
}

function unlockAchievement(achId) {
  if (rpgState.unlockedAchievements.includes(achId)) return;
  
  const ach = ACHIEVEMENT_LIST[achId];
  if (!ach) return;

  rpgState.unlockedAchievements.push(achId);
  rpgState.gold += ach.reward;
  rpgState.xp += ach.xpReward;

  const soundEnabled = document.getElementById('sound-toggle').checked;
  if (soundEnabled) playPurchaseFanfare();

  alert(`🏆 Achievement Unlocked: ${ach.title}\nReward: 🪙 ${ach.reward} Gold & ✨ ${ach.xpReward} XP!`);

  saveToStorage();
  renderAchievements();
  updateRPGUI();
  renderShop();
}

// --- CORE RPG MECHANICS ---
function addGold(amount) {
  rpgState.gold += amount;
  saveToStorage();
  updateRPGUI();
  renderShop();
  checkAchievements();
}

function addXP(amount) {
  rpgState.xp += amount;
  let target = rpgState.level * 100;
  
  if (rpgState.xp >= target) {
    rpgState.xp -= target;
    rpgState.level += 1;
    
    // Play synthesis sound
    const soundEnabled = document.getElementById('sound-toggle').checked;
    if (soundEnabled) playLevelUpFanfare();
    
    triggerLevelUpToast(rpgState.level);
  }

  saveToStorage();
  updateRPGUI();
  renderQuests();
}

function triggerLevelUpToast(newLevel) {
  let toast = document.querySelector('.level-up-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'level-up-toast';
    document.body.appendChild(toast);
  }

  // Calculate evolution name
  let name = 'Tiny Slime';
  if (newLevel >= 6 && newLevel <= 15) name = 'Armored Slime';
  else if (newLevel >= 16) name = 'Cosmic Spirit Slime';

  toast.innerHTML = `
    <span class="level-up-title">⚡ LEVEL UP! ⚡</span>
    <span class="level-up-sub">${rpgState.buddyName} reached Level ${newLevel}! (${name})</span>
  `;

  toast.classList.add('visible');

  const viewport = document.getElementById('aura-room-viewport');
  if (viewport) triggerHapticParticles(viewport);

  setTimeout(() => { toast.classList.remove('visible'); }, 3500);
}

function updateRPGUI() {
  const nameEl = document.getElementById('buddy-name');
  const levelEl = document.getElementById('buddy-level');
  const xpEl = document.getElementById('buddy-xp');
  const nextXpEl = document.getElementById('buddy-next-xp');
  const goldEl = document.getElementById('gold-balance');
  const fillEl = document.getElementById('xp-bar-fill');
  const stageEl = document.getElementById('evolution-stage');

  if (nameEl) nameEl.textContent = rpgState.buddyName;
  if (levelEl) levelEl.textContent = rpgState.level;
  if (xpEl) xpEl.textContent = rpgState.xp;
  
  const targetXp = rpgState.level * 100;
  if (nextXpEl) nextXpEl.textContent = targetXp;
  if (goldEl) goldEl.textContent = rpgState.gold;

  if (fillEl) {
    const pct = Math.min((rpgState.xp / targetXp) * 100, 100);
    fillEl.style.width = `${pct}%`;
  }

  if (stageEl) {
    let name = '(Tiny Slime)';
    if (rpgState.level >= 6 && rpgState.level <= 15) name = '(Armored Slime)';
    else if (rpgState.level >= 16) name = '(Cosmic Spirit)';
    stageEl.textContent = name;
  }
}

// --- UTILITY ALGORITHMS ---

function calculateStreakStats(habit) {
  if (habit.history.length === 0) return { current: 0, longest: 0 };

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let currentStreak = 0;
  const completedToday = habit.history.includes(todayStr);
  const completedYesterday = habit.history.includes(yesterdayStr);
  
  if (completedToday || completedYesterday) {
    let check = completedToday ? new Date() : yesterday;
    let keepChecking = true;
    
    while (keepChecking) {
      const checkStr = check.toISOString().split('T')[0];
      const isScheduled = habit.specificDays.includes(check.getDay());
      
      if (isScheduled) {
        if (habit.history.includes(checkStr)) {
          currentStreak++;
        } else {
          keepChecking = false;
        }
      }
      check.setDate(check.getDate() - 1);
    }
  }

  let datesSet = new Set(habit.history);
  let start = new Date(habit.createdAt);
  let end = new Date();
  let current = new Date(start);
  
  let longest = 0;
  let activeChain = 0;
  
  while (current <= end) {
    const currStr = current.toISOString().split('T')[0];
    const isScheduled = habit.specificDays.includes(current.getDay());
    
    if (isScheduled) {
      if (datesSet.has(currStr)) {
        activeChain++;
        if (activeChain > longest) longest = activeChain;
      } else {
        activeChain = 0;
      }
    }
    current.setDate(current.getDate() + 1);
  }

  return {
    current: currentStreak,
    longest: Math.max(longest, currentStreak)
  };
}

function getDaysOfCurrentWeek(date) {
  const currentDay = date.getDay();
  const offsetToMon = currentDay === 0 ? -6 : 1 - currentDay;
  
  const monday = new Date(date);
  monday.setDate(date.getDate() + offsetToMon);
  
  const days = [];
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);
    
    days.push({
      dateStr: current.toISOString().split('T')[0],
      dayOfWeek: current.getDay(),
      dayOfMonth: current.getDate(),
      label: dayLabels[i]
    });
  }

  return days;
}

// Format goal target date to human-readable format
function formatGoalDate(dateStr) {
  const opt = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', opt);
}

// Simple HTML escaping helper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// --- WEB AUDIO API SYNTHESIZER FANFARES ---
function playSuccessChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    
    const notes = [523.25, 659.25, 783.99, 1046.50];
    const duration = 0.08;
    
    notes.forEach((freq, index) => {
      osc.frequency.setValueAtTime(freq, now + index * duration);
    });
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.03);
    gain.gain.setValueAtTime(0.15, now + (notes.length * duration) - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (notes.length * duration) + 0.12);
    
    osc.start(now);
    osc.stop(now + (notes.length * duration) + 0.15);
  } catch (e) {}
}

function playPurchaseFanfare() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'triangle';
    
    const notes = [392.00, 523.25, 659.25, 783.99];
    const duration = 0.1;
    
    notes.forEach((freq, index) => {
      osc.frequency.setValueAtTime(freq, now + index * duration);
    });
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.04);
    gain.gain.setValueAtTime(0.2, now + (notes.length * duration) - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (notes.length * duration) + 0.15);
    
    osc.start(now);
    osc.stop(now + (notes.length * duration) + 0.2);
  } catch (e) {}
}

function playLevelUpFanfare() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
    const duration = 0.12;
    
    notes.forEach((freq, index) => {
      osc.frequency.setValueAtTime(freq, now + index * duration);
    });
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
    gain.gain.setValueAtTime(0.12, now + (notes.length * duration) - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (notes.length * duration) + 0.5);
    
    osc.start(now);
    osc.stop(now + (notes.length * duration) + 0.6);
  } catch (e) {}
}

function triggerHapticParticles(targetElement) {
  const rect = targetElement.getBoundingClientRect();
  const x = rect.left + rect.width / 2 + window.scrollX;
  const y = rect.top + rect.height / 2 + window.scrollY;
  
  const particleColors = ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'];
  const numParticles = 18;

  for (let i = 0; i < numParticles; i++) {
    const particle = document.createElement('div');
    particle.className = 'completion-particle';
    
    const size = Math.random() * 6 + 5;
    const color = particleColors[Math.floor(Math.random() * particleColors.length)];
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.backgroundColor = color;
    particle.style.left = `${x - size / 2}px`;
    particle.style.top = `${y - size / 2}px`;
    
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 50 + 40;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    
    particle.style.setProperty('--tx', `${tx}px`);
    particle.style.setProperty('--ty', `${ty}px`);
    
    document.body.appendChild(particle);
    
    setTimeout(() => { particle.remove(); }, 850);
  }
}
