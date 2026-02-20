/* ========================================
   Glassmorphism School System - Teacher
   تم انشاء الموقع بواسطة علي فارس عبد الحسين
   https://t.me/AT004
   ======================================== */

// ========================================
// Utility Functions
// ========================================
const Utils = {
    // Show toast notification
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

    // Show loading overlay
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

    // Hide loading overlay
    hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    },

    // Generate random code
    generateCode() {
        return 'STD-' + Math.floor(1000 + Math.random() * 9000);
    },

    // Validate email
    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Validate password
    validatePassword(password) {
        return password.length >= 6;
    },

    // Animate element on scroll
    animateOnScroll() {
        const elements = document.querySelectorAll('.card, .question-block, .form-group');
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
// Login Form Handler
// ========================================
class TeacherLoginForm {
    constructor() {
        this.loginForm = document.getElementById('loginForm');
        this.signupForm = document.getElementById('signupForm');
        this.toggleBtn = document.getElementById('toggleBtn');
        this.toggleText = document.getElementById('toggleText');
        this.isLoginMode = true;
        
        if (this.loginForm) {
            this.init();
        }
    }

    init() {
        this.addEventListeners();
        this.setupFloatingLabels();
        this.addEntranceAnimations();
    }

    addEventListeners() {
        // Toggle between login and signup
        if (this.toggleBtn) {
            this.toggleBtn.addEventListener('click', () => this.toggleMode());
        }

        // Form submissions
        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        if (this.signupForm) {
            this.signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Real-time validation
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.closest('form')) {
                e.preventDefault();
                const form = e.target.closest('form');
                form.requestSubmit();
            }
            if (e.key === 'Escape') {
                document.querySelectorAll('.error-message').forEach(el => {
                    el.classList.remove('show');
                });
            }
        });
    }

    setupFloatingLabels() {
        const inputs = document.querySelectorAll('.input-wrapper input');
        inputs.forEach(input => {
            if (input.value) {
                input.classList.add('has-value');
            }
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            input.addEventListener('blur', () => {
                input.parentElement.classList.remove('focused');
                if (input.value) {
                    input.classList.add('has-value');
                } else {
                    input.classList.remove('has-value');
                }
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

    toggleMode() {
        this.isLoginMode = !this.isLoginMode;
        
        if (this.isLoginMode) {
            this.loginForm.classList.remove('hidden');
            this.signupForm.classList.add('hidden');
            this.toggleText.innerHTML = 'ليس لديك حساب؟ <a id="toggleBtn">إنشاء حساب</a>';
        } else {
            this.loginForm.classList.add('hidden');
            this.signupForm.classList.remove('hidden');
            this.toggleText.innerHTML = 'لديك حساب بالفعل؟ <a id="toggleBtn">تسجيل الدخول</a>';
        }

        // Re-bind toggle button
        const newToggleBtn = document.getElementById('toggleBtn');
        if (newToggleBtn) {
            newToggleBtn.addEventListener('click', () => this.toggleMode());
        }

        // Add animation
        const activeForm = this.isLoginMode ? this.loginForm : this.signupForm;
        activeForm.style.animation = 'fadeIn 0.5s ease-out';
    }

    validateField(input) {
        const value = input.value.trim();
        const type = input.type;
        let isValid = true;
        let message = '';

        if (!value) {
            isValid = false;
            message = 'الحقل مطلوب';
        } else if (type === 'email' && !Utils.validateEmail(value)) {
            isValid = false;
            message = 'البريد الإلكتروني غير صالح';
        } else if (type === 'password' && !Utils.validatePassword(value)) {
            isValid = false;
            message = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        }

        if (isValid) {
            this.clearError(input);
        } else {
            this.showError(input, message);
        }

        return isValid;
    }

    showError(input, message) {
        const formGroup = input.closest('.form-group');
        let errorEl = formGroup.querySelector('.error-message');
        
        if (!errorEl) {
            errorEl = document.createElement('span');
            errorEl.className = 'error-message';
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
            const errorEl = formGroup.querySelector('.error-message');
            if (errorEl) {
                errorEl.classList.remove('show');
            }
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('loginUsername');
        const password = document.getElementById('loginPassword');
        
        const isUsernameValid = this.validateField(username);
        const isPasswordValid = this.validateField(password);

        if (!isUsernameValid || !isPasswordValid) {
            this.shakeForm();
            return;
        }

        Utils.showLoading();

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
            const teacher = teachers.find(t => 
                t.username === username.value && t.password === password.value
            );

            if (teacher) {
                localStorage.setItem('currentTeacher', JSON.stringify(teacher));
                Utils.hideLoading();
                this.showSuccess();
                setTimeout(() => {
                    window.location.href = 'teacher-dashboard.html';
                }, 2000);
            } else {
                Utils.hideLoading();
                Utils.showToast('بيانات الدخول غير صحيحة', 'error');
                this.shakeForm();
            }
        } catch (error) {
            Utils.hideLoading();
            Utils.showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const name = document.getElementById('signupName');
        const username = document.getElementById('signupUsername');
        const password = document.getElementById('signupPassword');
        
        const isValid = [name, username, password].every(field => this.validateField(field));

        if (!isValid) {
            this.shakeForm();
            return;
        }

        Utils.showLoading();

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
            
            if (teachers.find(t => t.username === username.value)) {
                Utils.hideLoading();
                this.showError(username, 'اسم المستخدم موجود بالفعل');
                return;
            }

            teachers.push({
                name: name.value,
                username: username.value,
                password: password.value
            });
            
            localStorage.setItem('teachers', JSON.stringify(teachers));
            Utils.hideLoading();
            Utils.showToast('تم إنشاء الحساب بنجاح!', 'success');
            
            setTimeout(() => {
                this.toggleMode();
            }, 1500);
        } catch (error) {
            Utils.hideLoading();
            Utils.showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        }
    }

    showSuccess() {
        const form = document.querySelector('.login-form:not(.hidden)');
        const successMessage = document.querySelector('.success-message');
        
        if (form) {
            form.style.opacity = '0';
            form.style.transform = 'translateY(-20px)';
        }

        setTimeout(() => {
            if (form) form.style.display = 'none';
            if (successMessage) {
                successMessage.classList.add('show');
            }
        }, 300);
    }

    shakeForm() {
        const form = this.isLoginMode ? this.loginForm : this.signupForm;
        form.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            form.style.animation = '';
        }, 500);
    }
}

// ========================================
// Dashboard Handler
// ========================================
class TeacherDashboard {
    constructor() {
        this.currentExamId = null;
        this.questions = [];
        this.questionCounter = 0;
        
        this.init();
    }

    init() {
        // Check authentication
        if (!localStorage.getItem('currentTeacher')) {
            window.location.href = 'teacher-login.html';
            return;
        }

        this.addEventListeners();
        this.addQuestionField();
        Utils.animateOnScroll();
    }

    addEventListeners() {
        // Total score input change
        const totalScoreInput = document.getElementById('totalScore');
        if (totalScoreInput) {
            totalScoreInput.addEventListener('input', () => this.updatePointsDisplay());
        }

        // Exam type change
        const examTypeSelect = document.getElementById('examType');
        if (examTypeSelect) {
            examTypeSelect.addEventListener('change', () => this.toggleQuestionType());
        }
    }

    showSection(id) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        event.target.classList.add('active');
        
        if (id === 'records') {
            this.loadExamsList();
        }
    }

    toggleQuestionType() {
        const type = document.getElementById('examType').value;
        const container = document.getElementById('questionsContainer');
        container.innerHTML = '';
        this.questions = [];
        this.questionCounter = 0;
        this.updatePointsDisplay();
        this.addQuestionField();
    }

    updatePointsDisplay() {
        const totalScore = parseFloat(document.getElementById('totalScore').value) || 0;
        const qCount = document.querySelectorAll('.question-block').length || 1;
        const pointsPerQ = (totalScore / qCount).toFixed(2);
        
        const display = document.getElementById('pointsPerQuestion');
        if (display) {
            display.textContent = `نقطة لكل سؤال: ${pointsPerQ} (من ${totalScore})`;
            display.style.animation = 'pulse 0.5s ease-out';
            setTimeout(() => display.style.animation = '', 500);
        }
    }

    addQuestionField() {
        const container = document.getElementById('questionsContainer');
        const type = document.getElementById('examType').value;
        const index = this.questionCounter++;
        
        const div = document.createElement('div');
        div.className = 'question-block';
        div.dataset.index = index;
        
        let optionsHTML = '';
        if (type === 'mcq') {
            optionsHTML = `
                <div class="options-container" id="options-${index}">
                    <div class="option-row">
                        <span class="option-label">الخيار أ:</span>
                        <input type="text" class="opt-text" placeholder="نص الخيار">
                        <input type="radio" name="correct-${index}" value="0" checked>
                        <span style="font-size:12px;color:#666">صحيح</span>
                    </div>
                    <div class="option-row">
                        <span class="option-label">الخيار ب:</span>
                        <input type="text" class="opt-text" placeholder="نص الخيار">
                        <input type="radio" name="correct-${index}" value="1">
                    </div>
                    <div class="option-row">
                        <span class="option-label">الخيار ج:</span>
                        <input type="text" class="opt-text" placeholder="نص الخيار">
                        <input type="radio" name="correct-${index}" value="2">
                    </div>
                    <div class="option-row">
                        <span class="option-label">الخيار د:</span>
                        <input type="text" class="opt-text" placeholder="نص الخيار">
                        <input type="radio" name="correct-${index}" value="3">
                    </div>
                    <button class="btn btn-sm" onclick="dashboard.addMoreOptions(${index})" style="margin-top:5px">+ إضافة خيار آخر</button>
                </div>
            `;
        } else {
            optionsHTML = `
                <div style="margin-top:10px;">
                    <label style="font-size:13px;color:#666;">الإجابة النموذجية:</label>
                    <input type="text" class="q-answer" placeholder="اكتب الإجابة الصحيحة للتصحيح التلقائي">
                </div>
            `;
        }
        
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong>سؤال ${index + 1}</strong>
                <button class="btn btn-danger btn-sm" onclick="this.parentElement.parentElement.remove(); dashboard.updatePointsDisplay();">حذف السؤال</button>
            </div>
            <input type="text" class="q-text" placeholder="نص السؤال" oninput="dashboard.updatePointsDisplay()">
            ${optionsHTML}
        `;
        container.appendChild(div);
        this.questions.push({});
        this.updatePointsDisplay();
    }

    addMoreOptions(index) {
        const container = document.getElementById(`options-${index}`);
        const optionCount = container.querySelectorAll('.option-row').length;
        const letters = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي'];
        const newDiv = document.createElement('div');
        newDiv.className = 'option-row';
        newDiv.innerHTML = `
            <span class="option-label">الخيار ${letters[optionCount] || optionCount}:</span>
            <input type="text" class="opt-text" placeholder="نص الخيار">
            <input type="radio" name="correct-${index}" value="${optionCount}">
        `;
        container.appendChild(newDiv);
    }

    async publishExam() {
        const title = document.getElementById('examTitle').value;
        const duration = document.getElementById('examDuration').value;
        const totalScore = parseFloat(document.getElementById('totalScore').value) || 100;
        const type = document.getElementById('examType').value;
        
        if (!title) {
            Utils.showToast('أدخل عنوان الامتحان', 'error');
            return;
        }
        if (!duration) {
            Utils.showToast('أدخل مدة الامتحان', 'error');
            return;
        }

        const qBlocks = document.querySelectorAll('.question-block');
        if (qBlocks.length === 0) {
            Utils.showToast('أضف سؤالاً واحداً على الأقل', 'error');
            return;
        }
        
        const pointsPerQuestion = (totalScore / qBlocks.length).toFixed(2);
        const examQuestions = [];
        
        qBlocks.forEach(block => {
            const qText = block.querySelector('.q-text').value;
            if (!qText) return;
            
            if (type === 'mcq') {
                const options = [];
                const optInputs = block.querySelectorAll('.opt-text');
                optInputs.forEach(opt => {
                    if (opt.value.trim()) options.push(opt.value.trim());
                });
                const correctRadio = block.querySelector('input[type="radio"]:checked');
                const correctIndex = correctRadio ? parseInt(correctRadio.value) : 0;
                examQuestions.push({ text: qText, options, correctIndex, points: parseFloat(pointsPerQuestion) });
            } else {
                const answer = block.querySelector('.q-answer').value;
                examQuestions.push({ text: qText, answer, points: parseFloat(pointsPerQuestion) });
            }
        });

        if (examQuestions.length === 0) {
            Utils.showToast('أضف أسئلة صحيحة', 'error');
            return;
        }

        Utils.showLoading();

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const examId = 'EXAM_' + Date.now();
            const examData = {
                id: examId,
                title,
                duration,
                totalScore,
                type,
                questions: examQuestions,
                students: [],
                createdAt: new Date().toLocaleDateString('ar-EG'),
                teacherName: JSON.parse(localStorage.getItem('currentTeacher') || '{}').name || 'معلم'
            };

            const exams = JSON.parse(localStorage.getItem('exams') || '[]');
            exams.push(examData);
            localStorage.setItem('exams', JSON.stringify(exams));
            
            this.currentExamId = examId;
            Utils.hideLoading();
            Utils.showToast(`تم نشر الامتحان بنجاح!`, 'success');
            
            setTimeout(() => {
                this.showSection('records');
                this.loadExamsList();
            }, 1500);
        } catch (error) {
            Utils.hideLoading();
            Utils.showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        }
    }

    loadExamsList() {
        const exams = JSON.parse(localStorage.getItem('exams') || '[]');
        const selector = document.getElementById('examSelector');
        selector.innerHTML = '<option value="">اختر الامتحان...</option>';
        exams.forEach(exam => {
            const opt = document.createElement('option');
            opt.value = exam.id;
            opt.textContent = `${exam.title} (${exam.totalScore} درجة)`;
            selector.appendChild(opt);
        });
    }

    loadExamRecords() {
        const examId = document.getElementById('examSelector').value;
        if (!examId) {
            document.getElementById('examInfoDisplay').style.display = 'none';
            return;
        }
        this.currentExamId = examId;
        
        const exams = JSON.parse(localStorage.getItem('exams') || '[]');
        const exam = exams.find(e => e.id === examId);
        
        const infoDiv = document.getElementById('examInfoDisplay');
        infoDiv.style.display = 'block';
        infoDiv.innerHTML = `
            <p><strong>عنوان الامتحان:</strong> ${exam.title}</p>
            <p><strong>الدرجة الكلية:</strong> ${exam.totalScore} درجة</p>
            <p><strong>عدد الأسئلة:</strong> ${exam.questions.length}</p>
            <p><strong>نوع الأسئلة:</strong> ${exam.type === 'mcq' ? 'اختيارات متعددة' : 'كتابية'}</p>
            <p><strong>تاريخ الإنشاء:</strong> ${exam.createdAt}</p>
        `;
        
        document.getElementById('examLinkDisplay').textContent = window.location.origin + '/student-login.html?exam=' + examId;
        
        const tbody = document.querySelector('#studentsTable tbody');
        tbody.innerHTML = '';
        
        exam.students.forEach((student, index) => {
            let gradeBadge = '';
            if (student.grade !== undefined && student.grade !== null) {
                const percentage = (student.grade / exam.totalScore) * 100;
                if (percentage >= 90) gradeBadge = '<span class="grade-badge grade-excellent">ممتاز</span>';
                else if (percentage >= 75) gradeBadge = '<span class="grade-badge grade-good">جيد جداً</span>';
                else if (percentage >= 50) gradeBadge = '<span class="grade-badge grade-good">جيد</span>';
                else gradeBadge = '<span class="grade-badge grade-poor">ضعيف</span>';
            }
            
            const row = `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.class}</td>
                    <td>${student.section}</td>
                    <td><span class="code-box">${student.code}</span></td>
                    <td>${student.grade !== undefined && student.grade !== null ? student.grade + ' / ' + exam.totalScore : '-'} ${gradeBadge}</td>
                    <td>${student.grade !== undefined && student.grade !== null ? '<span style="color:green">مكتمل</span>' : '<span style="color:orange">لم يؤدِ</span>'}</td>
                    <td>
                        ${student.answers ? `<button class="btn btn-sm btn-warning" onclick="dashboard.viewAnswers('${examId}', ${index})">عرض الإجابات</button>` : '-'}
                        ${student.grade !== undefined && student.grade !== null ? `<button class="btn btn-sm btn-danger" onclick="dashboard.resetStudent('${examId}', ${index})">إعادة</button>` : ''}
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    viewAnswers(examId, studentIndex) {
        const exams = JSON.parse(localStorage.getItem('exams') || '[]');
        const exam = exams.find(e => e.id === examId);
        const student = exam.students[studentIndex];
        
        const modalBody = document.getElementById('modalBody');
        let html = `<div style="margin-bottom:20px;"><strong>الطالب:</strong> ${student.name} | <strong>الدرجة:</strong> ${student.grade} / ${exam.totalScore}</div>`;
        
        exam.questions.forEach((q, index) => {
            const studentAnswer = student.answers[index];
            const isCorrect = studentAnswer.isCorrect;
            
            html += `
                <div style="border:1px solid #eee; padding:15px; margin-bottom:10px; border-radius:8px; ${isCorrect ? 'background:#f0fff4' : 'background:#fff5f5'}">
                    <p><strong>س${index + 1}:</strong> ${q.text}</p>
                    <p><strong>إجابة الطالب:</strong> ${studentAnswer.userAnswer || 'لم يجيب'}</p>
                    <p><strong>${isCorrect ? '✓ إجابة صحيحة' : '✗ إجابة خاطئة'}</strong></p>
                    <p><strong>الدرجة:</strong> ${isCorrect ? q.points : 0} / ${q.points}</p>
                </div>
            `;
        });
        
        modalBody.innerHTML = html;
        document.getElementById('answersModal').classList.add('show');
    }

    closeModal() {
        document.getElementById('answersModal').classList.remove('show');
    }

    resetStudent(examId, studentIndex) {
        if (!confirm('هل أنت متأكد من إعادة الامتحان لهذا الطالب؟ سيتم حذف درجته الحالية.')) return;
        
        const exams = JSON.parse(localStorage.getItem('exams') || '[]');
        const examIndex = exams.findIndex(e => e.id === examId);
        exams[examIndex].students[studentIndex].grade = null;
        exams[examIndex].students[studentIndex].answers = null;
        localStorage.setItem('exams', JSON.stringify(exams));
        this.loadExamRecords();
        Utils.showToast('تم إعادة تعيين حالة الطالب', 'success');
    }

    addStudent() {
        if (!this.currentExamId) {
            Utils.showToast('اختر امتحاناً أولاً', 'error');
            return;
        }
        const name = document.getElementById('studentName').value;
        const sClass = document.getElementById('studentClass').value;
        const section = document.getElementById('studentSection').value;
        if (!name || !sClass || !section) {
            Utils.showToast('أكمل بيانات الطالب', 'error');
            return;
        }
        const code = Utils.generateCode();
        const exams = JSON.parse(localStorage.getItem('exams') || '[]');
        const examIndex = exams.findIndex(e => e.id === this.currentExamId);
        exams[examIndex].students.push({ name, class: sClass, section, code, grade: null, answers: null });
        localStorage.setItem('exams', JSON.stringify(exams));
        this.loadExamRecords();
        document.getElementById('studentName').value = '';
        document.getElementById('studentClass').value = '';
        document.getElementById('studentSection').value = '';
        Utils.showToast(`تم إضافة الطالب ${name}\nكود الدخول: ${code}`, 'success');
    }

    logout() {
        localStorage.removeItem('currentTeacher');
        window.location.href = 'teacher-login.html';
    }
}

// ========================================
// Initialize on DOM Load
// ========================================
let dashboard;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize login form if on login page
    if (document.getElementById('loginForm')) {
        new TeacherLoginForm();
    }

    // Initialize dashboard if on dashboard page
    if (document.querySelector('.navbar')) {
        dashboard = new TeacherDashboard();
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
            const emailInput = document.querySelector('#loginUsername');
            if (emailInput && !emailInput.value) {
                setTimeout(() => emailInput.focus(), 100);
            }
        }
    }
});