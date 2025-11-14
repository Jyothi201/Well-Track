const habitForm = document.getElementById('habit-form');
const habitInput = document.getElementById('habit-input');
const habitList = document.getElementById('habit-list');
const progressCount = document.getElementById('progress-count');
const themeToggle = document.getElementById('theme-toggle');
const quoteBox = document.getElementById('quote-box');
const ctx = document.getElementById('progressChart').getContext('2d');

let habits = JSON.parse(localStorage.getItem('habits')) || [];

const quotes = [
  "Small steps every day lead to big changes.",
  "Your habits shape your future.",
  "Consistency beats intensity.",
  "Wellness is a daily practice.",
];

function showQuote() {
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  quoteBox.textContent = `"${randomQuote}"`;
}

function updateProgress() {
  const completed = habits.filter(h => h.completed).length;
  progressCount.textContent = `Completed: ${completed}`;
  progressCount.classList.add('updated');
  setTimeout(() => progressCount.classList.remove('updated'), 500);
  updateChart();
}

function saveHabits() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

function renderHabits() {
  habitList.innerHTML = '';
  habits.forEach((habit, index) => {
    const li = document.createElement('li');
    li.className = habit.completed ? 'completed' : '';
    li.innerHTML = `
      <span>${habit.name}</span>
      <div>
        <button onclick="toggleComplete(${index})">✔</button>
        <button onclick="deleteHabit(${index})">🗑</button>
      </div>
    `;
    habitList.appendChild(li);
  });
  updateProgress();
}

function toggleComplete(index) {
  habits[index].completed = !habits[index].completed;
  saveHabits();
  renderHabits();
}

function deleteHabit(index) {
  habits.splice(index, 1);
  saveHabits();
  renderHabits();
}

habitForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = habitInput.value.trim();
  if (name) {
    habits.push({ name, completed: false });
    habitInput.value = '';
    saveHabits();
    renderHabits();
  }
});

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

function requestNotificationPermission() {
  if (Notification.permission !== 'granted') {
    Notification.requestPermission();
  }
}

function sendReminder() {
  if (Notification.permission === 'granted') {
    new Notification('WellTrack Reminder', {
      body: 'Don’t forget to complete your habits today!',
    });
  }
}

function setupDailyReminder() {
  const now = new Date();
  const millisTill9AM = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0) - now;
  setTimeout(() => {
    sendReminder();
    setInterval(sendReminder, 24 * 60 * 60 * 1000);
  }, millisTill9AM);
}

function updateChart() {
  const weeklyData = [5, 8, 6, habits.filter(h => h.completed).length];
  progressChart.data.datasets[0].data = weeklyData;
  progressChart.update();
}

const progressChart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'This Week'],
    datasets: [{
      label: 'Habits Completed',
      data: [5, 8, 6, 0],
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
    }]
  },
});

window.onload = () => {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
  }
  requestNotificationPermission();
  setupDailyReminder();
  showQuote();
  renderHabits();
};