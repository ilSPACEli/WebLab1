// --- БАНК ПИТАНЬ ---
const questionsData = [
  
  // === РІВЕНЬ 1: ПОЧАТКОВИЙ (Easy) ===
  {
    id: 101, level: 'easy', type: 'radio',
    question: 'Який метод зберігає дані у localStorage?',
    options: ['localStorage.save()', 'localStorage.setItem()', 'localStorage.add()', 'localStorage.store()'],
    correct: 1
  },
  {
    id: 102, level: 'easy', type: 'select',
    question: 'Який тип даних приймає localStorage?',
    options: ['Тільки String (рядки)', 'Будь-які об\'єкти', 'Числа та булеві значення', 'JSON об\'єкти'],
    correct: 0
  },
  {
    id: 103, level: 'easy', type: 'radio',
    question: 'Як отримати дані з sessionStorage?',
    options: ['getItem()', 'get()', 'retrieve()', 'fetch()'],
    correct: 0
  },

  // === РІВЕНЬ 2: СЕРЕДНІЙ (Medium) ===
  {
    id: 201, level: 'medium', type: 'drag-drop',
    question: 'Співставте команду з її описом:',
    pairs: [
      { term: 'setItem', def: 'Запис' },
      { term: 'getItem', def: 'Читання' },
      { term: 'clear', def: 'Очистка' },
      { term: 'length', def: 'Кількість' }
    ]
  },
  {
    id: 202, level: 'medium', type: 'text',
    question: 'Напишіть назву методу для перетворення об\'єкта в JSON рядок:',
    correct: 'JSON.stringify'
  },

  // === РІВЕНЬ 3: СКЛАДНИЙ (Hard) ===
  {
    id: 301, level: 'hard', type: 'checkbox',
    question: 'Які особливості localStorage? (Оберіть всі правильні)',
    options: [
      'Дані не мають терміну дії',
      'Дані видаляються при закритті вкладки',
      'Доступний тільки в межах одного домену',
      'Об\'єм пам\'яті зазвичай обмежений 5-10 МБ'
    ],
    correct: [0, 2, 3] 
  },
  {
    id: 302, level: 'hard', type: 'text',
    question: 'Введіть код для видалення ключа "token" з локального сховища:',
    correct: 'localStorage.removeItem("token")'
  },
];

// --- КЛАС QUIZ ---
class Quiz {
  constructor() {
    this.user = { name: '', group: '' };
    this.currentLevel = '';
    this.questions = [];
    this.currentIndex = 0;
    this.score = 0;
    this.timer = null;
    this.seconds = 0;
  }

  init() {
    const savedResult = localStorage.getItem('lastQuizResult');
    if (savedResult) {
      const data = JSON.parse(savedResult);
      const resultsDiv = document.getElementById('last-results');
      if(resultsDiv) {
        resultsDiv.style.display = 'block';
        document.getElementById('result-display').innerHTML = 
          `Студент: <b>${data.name}</b><br>Рівень: ${data.level}<br>Результат: ${data.score}%`;
      }
    }

    const form = document.getElementById('student-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.user.name = document.getElementById('username').value;
        this.user.group = document.getElementById('group').value;
        this.switchSection('level-section');
      });
    }
  }

  switchSection(id) {
    document.querySelectorAll('.quiz-container').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(id);
    if(target) target.classList.add('active');
  }

  startLevel(level) {
    this.currentLevel = level;
    const levelQuestions = questionsData.filter(q => q.level === level);
    
    const count = levelQuestions.length < 10 ? levelQuestions.length : 10;
    this.questions = this.shuffleArray(levelQuestions).slice(0, count);
    
    if (this.questions.length === 0) {
      alert("Банк питань для цього рівня порожній! Додайте питання в js/quiz.js");
      return;
    }

    this.currentIndex = 0;
    this.score = 0;
    this.startTimer();
    this.switchSection('quiz-section');
    this.renderQuestion();
  }

  renderQuestion() {
    const qData = this.questions[this.currentIndex];
    const area = document.getElementById('question-area');
    const counter = document.getElementById('question-counter');
    
    counter.textContent = `Питання ${this.currentIndex + 1} з ${this.questions.length}`;
    area.innerHTML = ''; 

    const card = document.createElement('div');
    card.className = 'question-card';
    
    const title = document.createElement('h3');
    title.textContent = qData.question;
    card.appendChild(title);

    if (qData.type === 'radio') {
        const optionsDiv = document.createElement('div');
        optionsDiv.className = 'options-grid';
        this.shuffleArray(qData.options).forEach((opt) => {
            const originalIndex = qData.options.indexOf(opt);
            optionsDiv.innerHTML += `
                <label class="checkbox">
                    <input type="radio" name="q_radio" value="${originalIndex}">
                    ${opt}
                </label>`;
        });
        card.appendChild(optionsDiv);

    } else if (qData.type === 'checkbox') {
        const optionsDiv = document.createElement('div');
        optionsDiv.className = 'options-grid';
        qData.options.forEach((opt, idx) => {
             optionsDiv.innerHTML += `
                <label class="checkbox">
                    <input type="checkbox" name="q_check" value="${idx}">
                    ${opt}
                </label>`;
        });
        card.appendChild(optionsDiv);

    } else if (qData.type === 'text') {
        card.innerHTML += `<input type="text" id="q_text" placeholder="Введіть відповідь">`;

    } else if (qData.type === 'select') {
        let selectHtml = `<select id="q_select"><option value="" disabled selected>Оберіть...</option>`;
        qData.options.forEach((opt, idx) => {
            selectHtml += `<option value="${idx}">${opt}</option>`;
        });
        selectHtml += `</select>`;
        card.innerHTML += selectHtml;

    } else if (qData.type === 'drag-drop') {
        const container = document.createElement('div');
        
        qData.pairs.forEach(pair => {
            container.innerHTML += `
                <div class="drop-zone-container">
                    <strong>${pair.def}</strong> &rarr; 
                    <div class="drop-zone" data-correct="${pair.term}"></div>
                </div>`;
        });

        const dragList = document.createElement('div');
        dragList.className = 'draggable-list';
        const terms = this.shuffleArray(qData.pairs.map(p => p.term));
        
        terms.forEach(term => {
            const dragItem = document.createElement('span');
            dragItem.className = 'draggable-item';
            dragItem.draggable = true;
            dragItem.textContent = term;
            dragItem.id = `term-${term}`;
            
            dragItem.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text', e.target.id);
            });
            dragList.appendChild(dragItem);
        });

        container.prepend(dragList);
        card.appendChild(container);
        
        setTimeout(() => this.addDropListeners(), 100);
    }

    area.appendChild(card);
  }

  addDropListeners() {
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.addEventListener('dragover', e => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });
        zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
        
        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            const data = e.dataTransfer.getData('text');
            const draggedEl = document.getElementById(data);
            
            if (zone.children.length === 0 && draggedEl) {
                zone.appendChild(draggedEl);
            }
        });
    });
  }

  nextQuestion() {
    const qData = this.questions[this.currentIndex];
    let isCorrect = false;

    if (qData.type === 'radio') {
        const selected = document.querySelector('input[name="q_radio"]:checked');
        if (selected && parseInt(selected.value) === qData.correct) isCorrect = true;

    } else if (qData.type === 'checkbox') {
        const checked = Array.from(document.querySelectorAll('input[name="q_check"]:checked'))
                             .map(el => parseInt(el.value));
        if (JSON.stringify(checked.sort()) === JSON.stringify(qData.correct.sort())) isCorrect = true;

    } else if (qData.type === 'text') {
        const input = document.getElementById('q_text').value.trim();
        const normalize = str => str.replace(/[\s;"']/g, '').toLowerCase();
        if (normalize(input).includes(normalize(qData.correct))) isCorrect = true;

    } else if (qData.type === 'select') {
        const val = document.getElementById('q_select').value;
        if (val && parseInt(val) === qData.correct) isCorrect = true;

    } else if (qData.type === 'drag-drop') {
        let matches = 0;
        document.querySelectorAll('.drop-zone').forEach(zone => {
            if (zone.children.length > 0) {
                const term = zone.children[0].textContent; 
                if (term === zone.dataset.correct) matches++;
            }
        });
        if (matches === qData.pairs.length) isCorrect = true;
    }

    if (isCorrect) this.score++;

    this.currentIndex++;
    if (this.currentIndex < this.questions.length) {
        this.renderQuestion();
    } else {
        this.finishQuiz();
    }
  }

  finishQuiz() {
    clearInterval(this.timer);
    this.switchSection('result-section');
    
    const percentage = Math.round((this.score / this.questions.length) * 100);
    
    document.getElementById('res-name').textContent = `${this.user.name} (${this.user.group})`;
    document.getElementById('res-level').textContent = this.currentLevel === 'easy' ? 'Початковий' : this.currentLevel === 'medium' ? 'Середній' : 'Складний';
    document.getElementById('res-score').textContent = percentage;

    const resultData = {
        name: this.user.name,
        group: this.user.group,
        level: this.currentLevel,
        score: percentage,
        date: new Date().toLocaleString()
    };
    localStorage.setItem('lastQuizResult', JSON.stringify(resultData));
  }

  startTimer() {
    this.seconds = 0;
    const timerEl = document.getElementById('timer');
    if(this.timer) clearInterval(this.timer);
    
    this.timer = setInterval(() => {
        this.seconds++;
        const m = Math.floor(this.seconds / 60).toString().padStart(2, '0');
        const s = (this.seconds % 60).toString().padStart(2, '0');
        timerEl.textContent = `Час: ${m}:${s}`;
    }, 1000);
  }

  shuffleArray(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }
}

document.addEventListener('DOMContentLoaded', () => {
    const quizApp = new Quiz();
    quizApp.init();
    
    window.quizApp = quizApp; 
});