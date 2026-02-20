/* ========================================
   Neumorphism School System - Student
   تم انشاء الموقع بواسطة علي فارس عبد الحسين
   https://t.me/AT004
   ======================================== */

// ========================================
// Utility Functions
// ========================================
const StudentUtils = {
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    },

    showLoading() {
        let overlay = document.querySelector('.loading-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            overlay.innerHTML = '<div class="loading-spinner"></div>';
            document.body.appendChild(overlay);
        }
        overlay.classList.add('show');
    },

    hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    },

    animateOnScroll() {
        const elements = document.querySelectorAll('.question, .form-group');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });

        elements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            observer.observe(el);
        });
    }
};

// ========================================
// Student Login Form Handler
// ========================================
class StudentLoginForm {
    constructor() {
        this.form = document.getElementById('studentAccessForm');
        if (this.form) {
            this.init();
        }
    }

    init() {
        this.addEventListeners();
        this.addEntranceAnimations();
    }

    addEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        const inputs = this.form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });

        // Add soft press effects
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.closest('.input-group').style.transform = 'scale(0.98)';
            });
            input.addEventListener('blur', () => {
                input.closest('.input-group').style.transform = 'scale(1)';
            });
        });
    }

    addEntranceAnimations() {
        const card = document.querySelector('.login-card');
        if (card) {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        }
    }

    validateField(input) {
        const value = input.value.trim();
        if (!value) {
            this.showError(input, 'الحقل مطلوب');
            return false;
        }
        this.clearError(input);
        return true;
    }

    showError(input, message) {
        const formGroup = input.closest('.form-group');
        let errorEl = formGroup.querySelector('.error');
        
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'error';
            formGroup.appendChild(errorEl);
        }

        formGroup.classList.add('error');
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }

    clearError(input) {
        const formGroup = input.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('error');
            const errorEl = formGroup.querySelector('.error');
            if (errorEl) {
                errorEl.classList.remove('show');
            }
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('sName');
        const sClass = document.getElementById('sClass');
        const section = document.getElementById('sSection');
        const code = document.getElementById('sCode');
        
        const isValid = [name, sClass, section, code].every(field => this.validateField(field));

        if (!isValid) {
            this.shakeForm();
            return;
        }

        StudentUtils.showLoading();

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const exams = JSON.parse(localStorage.getItem('exams') || '[]');
            let foundExam = null;
            let foundStudent = null;

            for (let exam of exams) {
                const student = exam.students.find(s => s.code === code.value);
                if (student && student.name === name.value) {
                    if (student.grade !== null && student.grade !== undefined) {
                        StudentUtils.hideLoading();
                        StudentUtils.showToast('لقد أديت هذا الامتحان سابقاً', 'error');
                        return;
                    }
                    foundExam = exam;
                    foundStudent = student;
                    break;
                }
            }

            if (foundExam && foundStudent) {
                localStorage.setItem('currentStudentSession', JSON.stringify({
                    examId: foundExam.id,
                    studentCode: code.value
                }));
                StudentUtils.hideLoading();
                StudentUtils.showToast('تم تسجيل الدخول بنجاح!', 'success');
                setTimeout(() => {
                    window.location.href = 'student-exam.html';
                }, 1500);
            } else {
                StudentUtils.hideLoading();
                StudentUtils.showToast('الكود أو الاسم غير صحيح', 'error');
                this.shakeForm();
            }
        } catch (error) {
            StudentUtils.hideLoading();
            StudentUtils.showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        }
    }

    shakeForm() {
        const card = document.querySelector('.login-card');
        card.style.animation = 'gentleShake 0.5s ease-in-out';
        setTimeout(() => {
            card.style.animation = '';
        }, 500);
    }
}

// ========================================
// Student Exam Handler
// ========================================
class StudentExam {
    constructor() {
        this.session = JSON.parse(localStorage.getItem('currentStudentSession'));
        if (!this.session) {
            window.location.href = 'student-login.html';
            return;
        }

        this.exams = JSON.parse(localStorage.getItem('exams') || '[]');
        this.exam = this.exams.find(e => e.id === this.session.examId);
        this.studentIndex = this.exam.students.findIndex(s => s.code === this.session.studentCode);

        if (!this.exam || this.studentIndex === -1) {
            alert('خطأ في البيانات');
            window.location.href = 'student-login.html';
            return;
        }

        this.init();
    }

    init() {
        this.displayExamInfo();
        this.renderQuestions();
        this.startTimer();
        StudentUtils.animateOnScroll();
    }

    displayExamInfo() {
        document.getElementById('examTitleDisplay').textContent = this.exam.title;
        document.getElementById('totalScoreDisplay').textContent = this.exam.totalScore;
        document.getElementById('questionsCountDisplay').textContent = this.exam.questions.length;
    }

    renderQuestions() {
        const wrapper = document.getElementById('questionsWrapper');
        const letters = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي'];

        this.exam.questions.forEach((q, index) => {
            const div = document.createElement('div');
            div.className = 'question';
            
            if (this.exam.type === 'mcq') {
                let optionsHTML = '';
                q.options.forEach((opt, optIndex) => {
                    optionsHTML += `
                        <label onclick="StudentExam.selectOption(this)">
                            <input type="radio" name="q${index}" value="${optIndex}">
                            ${letters[optIndex] || optIndex}. ${opt}
                        </label>
                    `;
                });
                div.innerHTML = `
                    <h3>س${index + 1}: ${q.text} <span class="question-points">(${q.points} نقطة)</span></h3>
                    <div class="options">${optionsHTML}</div>
                `;
            } else {
                div.innerHTML = `
                    <h3>س${index + 1}: ${q.text} <span class="question-points">(${q.points} نقطة)</span></h3>
                    <textarea name="q${index}" placeholder="اكتب إجابتك هنا..."></textarea>
                `;
            }
            wrapper.appendChild(div);
        });
    }

    static selectOption(label) {
        const parent = label.parentElement;
        parent.querySelectorAll('label').forEach(l => l.classList.remove('selected'));
        label.classList.add('selected');
    }

    startTimer() {
        let time = this.exam.duration * 60;
        const timerEl = document.getElementById('timer');
        const timeDisplay = document.getElementById('timeDisplay');
        
        this.timerInterval = setInterval(() => {
            const m = Math.floor(time / 60);
            const s = time % 60;
            const timeStr = `${m}:${s < 10 ? '0'+s : s}`;
            timerEl.textContent = timeStr;
            if (timeDisplay) timeDisplay.textContent = timeStr;
            time--;
            
            if (time < 0) {
                clearInterval(this.timerInterval);
                this.submitExam();
            }
            
            // Warning when time is low
            if (time < 60 && time > 0) {
                timerEl.style.background = '#f59e0b';
                timerEl.style.animation = 'softPulse 0.5s infinite';
            }
            if (time < 30 && time > 0) {
                timerEl.style.background = '#ef4444';
            }
        }, 1000);
    }

    async submitExam() {
        if (!confirm('هل أنت متأكد من إنهاء الامتحان وتصحيح الإجابات؟')) return;

        StudentUtils.showLoading();

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            let score = 0;
            const answers = [];
            
            this.exam.questions.forEach((q, index) => {
                const inputs = document.getElementsByName(`q${index}`);
                let userAnswer = '';
                let isCorrect = false;
                
                if (this.exam.type === 'mcq') {
                    for (let input of inputs) {
                        if (input.checked) {
                            userAnswer = q.options[parseInt(input.value)] || '';
                            if (parseInt(input.value) === q.correctIndex) {
                                isCorrect = true;
                                score += q.points;
                            }
                        }
                    }
                } else {
                    userAnswer = inputs[0].value.trim();
                    if (userAnswer.toLowerCase() === q.answer.toLowerCase()) {
                        isCorrect = true;
                        score += q.points;
                    }
                }
                
                answers.push({
                    questionIndex: index,
                    userAnswer,
                    isCorrect,
                    points: isCorrect ? q.points : 0
                });
            });

            // Save results
            this.exam.students[this.studentIndex].grade = score;
            this.exam.students[this.studentIndex].answers = answers;
            this.exam.students[this.studentIndex].completedAt = new Date().toLocaleString('ar-EG');
            localStorage.setItem('exams', JSON.stringify(this.exams));

            StudentUtils.hideLoading();

            // Show result
            document.getElementById('examForm').style.display = 'none';
            document.getElementById('timer').style.display = 'none';
            const resultBox = document.getElementById('resultBox');
            resultBox.classList.add('show');
            document.getElementById('scoreDisplay').textContent = `${score} / ${this.exam.totalScore}`;
            const percentage = ((score / this.exam.totalScore) * 100).toFixed(1);
            document.getElementById('percentageDisplay').textContent = `النسبة المئوية: ${percentage}%`;

            setTimeout(() => {
                localStorage.removeItem('currentStudentSession');
                StudentUtils.showToast('تم تسليم الامتحان بنجاح!', 'success');
            }, 3000);
        } catch (error) {
            StudentUtils.hideLoading();
            StudentUtils.showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        }
    }
}

// ========================================
// Initialize on DOM Load
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize login form if on login page
    if (document.getElementById('studentAccessForm')) {
        new StudentLoginForm();
    }

    // Initialize exam if on exam page
    if (document.getElementById('questionsWrapper')) {
        window.StudentExam = new StudentExam();
    }

    // Add page transition animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-out';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName !== 'INPUT') {
            const nameInput = document.querySelector('#sName');
            if (nameInput && !nameInput.value) {
                setTimeout(() => nameInput.focus(), 100);
            }
        }
    }
});