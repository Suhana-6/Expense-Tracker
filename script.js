// Initialize app
class ExpenseTracker {
    constructor() {
// console.log('ExpenseTracker constructor called');
        this.expenses = [];
        this.chart = null;
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.loadFromStorage().then(() => {
// console.log('Loaded expenses:', this.expenses.length);
            this.init();
        });
    }

    init() {
        // console.log('Initializing...');
        this.setupEventListeners();
        this.render();
        if (document.getElementById('expenseListPage')) {
            localStorage.setItem('currentPage', 'list');
            this.renderExpenseListPage();
        }
        if (document.getElementById('yearComparisonTable')) {
            localStorage.setItem('currentPage', 'comparison');
            this.renderComparisons();
        }
        if (document.getElementById('expenseForm')) {
            localStorage.setItem('currentPage', 'add');
        }
        if (document.getElementById('totalAmount')) {
            localStorage.setItem('currentPage', 'dashboard');
        }
    }

    // Setup Event Listeners
    setupEventListeners() {
        // Check if we're on the dashboard page
        if (document.getElementById('addExpenseBtn')) {
            const addBtn = document.getElementById('addExpenseBtn');
            const viewExpensesBtn = document.getElementById('viewExpensesBtn');
            const compareExpensesBtn = document.getElementById('compareExpensesBtn');
            const logoutBtn = document.getElementById('logoutBtn');

            if (addBtn) addBtn.addEventListener('click', () => {
                window.location.href = 'add-expense.html';
            });
            if (viewExpensesBtn) viewExpensesBtn.addEventListener('click', () => {
                window.location.href = 'expense-list.html';
            });
            if (compareExpensesBtn) compareExpensesBtn.addEventListener('click', () => {
                window.location.href = 'expense-comparison.html';
            });
            if (logoutBtn) logoutBtn.addEventListener('click', () => {
                if (typeof auth !== 'undefined' && auth.logout) {
                    auth.logout();
                }
            });
        }

        // Check if we're on the expense list page
        if (document.getElementById('expenseListPage')) {
            const addBtn = document.getElementById('addExpenseBtn');
            const searchBtn = document.getElementById('searchFilters');
            const clearBtn = document.getElementById('clearFilters');
            const backBtn = document.getElementById('backToDashboard');
            const logoutBtn = document.getElementById('logoutBtn');

            if (addBtn) addBtn.addEventListener('click', () => {
                window.location.href = 'add-expense.html';
            });
            if (searchBtn) searchBtn.addEventListener('click', () => {
                this.currentPage = 1;
                this.renderExpenseListPage();
            });
            if (clearBtn) clearBtn.addEventListener('click', () => this.clearFilters());
            if (backBtn) backBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
            if (logoutBtn) logoutBtn.addEventListener('click', () => {
                if (typeof auth !== 'undefined' && auth.logout) {
                    auth.logout();
                }
            });
        }

        // Check if we're on the expense comparison page
        if (document.getElementById('yearComparisonTable')) {
            const addBtn = document.getElementById('addExpenseBtn');
            const backBtn = document.getElementById('backToDashboard');
            const logoutBtn = document.getElementById('logoutBtn');
            const compareYearsBtn = document.getElementById('compareYears');
            const compareMonthsBtn = document.getElementById('compareMonths');

            if (addBtn) addBtn.addEventListener('click', () => {
                window.location.href = 'add-expense.html';
            });
            if (backBtn) backBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
            if (logoutBtn) logoutBtn.addEventListener('click', () => {
                if (typeof auth !== 'undefined' && auth.logout) {
                    auth.logout();
                }
            });
            if (compareYearsBtn) compareYearsBtn.addEventListener('click', () => this.renderYearComparison());
            if (compareMonthsBtn) compareMonthsBtn.addEventListener('click', () => this.renderMonthComparison());
        }

        // Check if we're on the add expense page
        if (document.getElementById('expenseForm')) {
            const form = document.getElementById('expenseForm');
            const backBtn = document.getElementById('backToDashboard');
            const logoutBtn = document.getElementById('logoutBtn');

            if (form) form.addEventListener('submit', (e) => this.addExpense(e));
            if (backBtn) backBtn.addEventListener('click', () => {
                window.history.back();
            });
            if (logoutBtn) logoutBtn.addEventListener('click', () => {
                if (typeof auth !== 'undefined' && auth.logout) {
                    auth.logout();
                }
            });
            this.setTodayDate();
        }
    }

    // Add Expense
    async addExpense(e) {
        e.preventDefault();
// console.log('addExpense called');

        const description = document.getElementById('description');
        const amount = document.getElementById('amount');
        const category = document.getElementById('category');
        const date = document.getElementById('date');
        const paymentMethod = document.getElementById('paymentMethod');
        const form = document.getElementById('expenseForm');

        if (!description || !amount || !category || !date || !paymentMethod || !form) {
// console.log('Missing form elements');
            return;
        }

        const expense = {
            id: Date.now(),
            description: description.value,
            amount: parseFloat(amount.value),
            category: category.value,
            date: date.value,
            paymentMethod: paymentMethod.value
        };

// console.log('Created expense:', expense);

        // Validation
        if (!expense.description || !expense.amount || !expense.category || !expense.date) {
            alert('Please fill in all fields');
            return;
        }

        // Ensure expenses is an array
        if (!Array.isArray(this.expenses)) {
// console.log('Resetting expenses to array');
            this.expenses = [];
        }

        this.expenses.push(expense);
// console.log('Expenses array now has:', this.expenses.length, 'items');

        try {
            await this.saveToStorage();
// console.log('Save to storage completed');
        } catch (error) {
// console.error('Error saving:', error);
        }

        // Only render if on dashboard, otherwise redirect
        if (document.getElementById('totalAmount')) {
            this.render();
        } else {
            const currentPage = localStorage.getItem('currentPage');
            if (currentPage === 'list') {
                window.location.href = 'expense-list.html';
            } else if (currentPage === 'comparison') {
                window.location.href = 'expense-comparison.html';
            } else {
                window.location.href = 'index.html';
            }
        }
        if (form) form.reset();
        this.setTodayDate();
    }

    // Delete Expense
    async deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(exp => exp.id !== id);
            await this.saveToStorage();
            if (document.getElementById('expenseListPage')) {
                this.renderExpenseListPage();
            } else {
                this.render();
            }
        }
    }

    // Filter Expenses
    getFilteredExpenses() {
        let filtered = this.expenses;

        const categoryFilter = document.getElementById('categoryFilter');
        const dateFilter = document.getElementById('dateFilter');

        const categoryValue = categoryFilter ? categoryFilter.value : '';
        const dateValue = dateFilter ? dateFilter.value : '';

        if (categoryValue) {
            filtered = filtered.filter(exp => exp.category === categoryValue);
        }

        if (dateValue) {
            filtered = filtered.filter(exp => exp.date >= dateValue);
        }

        return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    // Clear Filters
    clearFilters() {
        const categoryFilter = document.getElementById('categoryFilter');
        const dateFilter = document.getElementById('dateFilter');

        if (categoryFilter) categoryFilter.value = '';
        if (dateFilter) dateFilter.value = '';
        this.currentPage = 1;
        if (document.getElementById('expenseListPage')) {
            this.renderExpenseListPage();
        } else {
            this.render();
        }
    }

    // Calculate totals
    calculateTotals() {
        const filtered = this.getFilteredExpenses();
        const total = filtered.reduce((sum, exp) => sum + exp.amount, 0);

        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthExpenses = this.expenses.filter(exp => exp.date.startsWith(currentMonth));
        const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

        return {
            total: total.toFixed(2),
            monthTotal: monthTotal.toFixed(2),
            count: filtered.length
        };
    }

    // Calculate category breakdown
    calculateCategoryBreakdown() {
        const filtered = this.getFilteredExpenses();
        const breakdown = {};

        filtered.forEach(exp => {
            if (!breakdown[exp.category]) {
                breakdown[exp.category] = 0;
            }
            breakdown[exp.category] += exp.amount;
        });

        return breakdown;
    }

    // Calculate category breakdown for all expenses (for pie chart)
    calculateAllCategoryBreakdown() {
        const breakdown = {};

        this.expenses.forEach(exp => {
            if (!breakdown[exp.category]) {
                breakdown[exp.category] = 0;
            }
            breakdown[exp.category] += exp.amount;
        });

        return breakdown;
    }

    // Render all sections
    render() {
        // Only render if we're on the dashboard page
        if (document.getElementById('totalAmount')) {
            this.updateSummary();
            this.renderCategoryStats();
        }
    }

    // Render Expense List Page
    renderExpenseListPage() {
        if (!document.getElementById('expenseListPage')) return;

        const filtered = this.getFilteredExpenses();
        const totalPages = Math.ceil(filtered.length / this.itemsPerPage);

        if (this.currentPage > totalPages) this.currentPage = totalPages || 1;

        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageItems = filtered.slice(start, end);

        this.renderExpensesList(pageItems);
        this.renderPagination(totalPages);
    }

    // Render Pagination
    renderPagination(totalPages) {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;

        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        const prevDisabled = this.currentPage === 1 ? 'disabled' : '';
        const nextDisabled = this.currentPage === totalPages ? 'disabled' : '';

        pagination.innerHTML = `
            <button class="btn btn-secondary" id="prevPage" ${prevDisabled}>Previous</button>
            <span>Page ${this.currentPage} of ${totalPages}</span>
            <button class="btn btn-secondary" id="nextPage" ${nextDisabled}>Next</button>
        `;

        // Add event listeners
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');

        if (prevBtn && !prevDisabled) {
            prevBtn.addEventListener('click', () => {
                this.currentPage--;
                this.renderExpenseListPage();
            });
        }
        if (nextBtn && !nextDisabled) {
            nextBtn.addEventListener('click', () => {
                this.currentPage++;
                this.renderExpenseListPage();
            });
        }
    }

    // Render Comparisons
    renderComparisons() {
        this.populateSelects();
        this.renderYearComparison();
        this.renderMonthComparison();
    }

    // Populate Selects
    populateSelects() {
        const years = [...new Set(this.expenses.map(exp => exp.date.slice(0, 4)))].sort();
        const months = [...new Set(this.expenses.map(exp => exp.date.slice(0, 7)))].sort();

        const year1 = document.getElementById('year1');
        const year2 = document.getElementById('year2');
        const month1 = document.getElementById('month1');
        const month2 = document.getElementById('month2');

        // Populate years
        years.forEach(year => {
            year1.innerHTML += `<option value="${year}">${year}</option>`;
            year2.innerHTML += `<option value="${year}">${year}</option>`;
        });

        // Populate months
        months.forEach(month => {
            month1.innerHTML += `<option value="${month}">${month}</option>`;
            month2.innerHTML += `<option value="${month}">${month}</option>`;
        });

        // Set defaults
        if (years.length > 1) {
            year1.value = years[years.length - 1];
            year2.value = years[years.length - 2];
        } else if (years.length === 1) {
            year1.value = years[0];
            year2.value = years[0];
        }

        if (months.length > 1) {
            month1.value = months[months.length - 1];
            month2.value = months[months.length - 2];
        } else if (months.length === 1) {
            month1.value = months[0];
            month2.value = months[0];
        }

        this.updateCompareButtons();

        // Add onchange listeners to prevent same selection
        year1.addEventListener('change', () => {
            if (year1.value === year2.value && year1.value !== '') {
                alert('Please select different years for comparison.');
                year1.value = '';
            }
            this.updateCompareButtons();
        });
        year2.addEventListener('change', () => {
            if (year2.value === year1.value && year2.value !== '') {
                alert('Please select different years for comparison.');
                year2.value = '';
            }
            this.updateCompareButtons();
        });
        month1.addEventListener('change', () => {
            if (month1.value === month2.value && month1.value !== '') {
                alert('Please select different months for comparison.');
                month1.value = '';
            }
            this.updateCompareButtons();
        });
        month2.addEventListener('change', () => {
            if (month2.value === month1.value && month2.value !== '') {
                alert('Please select different months for comparison.');
                month2.value = '';
            }
            this.updateCompareButtons();
        });
    }

    // Update Compare Buttons
    updateCompareButtons() {
        const year1 = document.getElementById('year1').value;
        const year2 = document.getElementById('year2').value;
        const month1 = document.getElementById('month1').value;
        const month2 = document.getElementById('month2').value;

        const compareYearsBtn = document.getElementById('compareYears');
        const compareMonthsBtn = document.getElementById('compareMonths');

        compareYearsBtn.disabled = !year1 || !year2;
        compareMonthsBtn.disabled = !month1 || !month2;
    }

    // Render Year Comparison
    renderYearComparison() {
        const year1 = document.getElementById('year1').value;
        const year2 = document.getElementById('year2').value;

        if (!year1 || !year2) return;

        // Update headers
        document.getElementById('yearHeader1').textContent = year1;
        document.getElementById('yearHeader2').textContent = year2;

        const yearData = this.calculateComparison(year1, year2, 'year');
        this.populateComparisonTable('yearComparisonTable', yearData, 'totalYearExtra');
    }

    // Render Month Comparison
    renderMonthComparison() {
        const month1 = document.getElementById('month1').value;
        const month2 = document.getElementById('month2').value;

        if (!month1 || !month2) return;

        // Update headers
        document.getElementById('monthHeader1').textContent = this.formatMonth(month1);
        document.getElementById('monthHeader2').textContent = this.formatMonth(month2);

        const monthData = this.calculateComparison(month1, month2, 'month');
        this.populateComparisonTable('monthComparisonTable', monthData, 'totalMonthExtra');
    }

    // Format Month
    formatMonth(monthStr) {
        const [year, month] = monthStr.split('-');
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return `${monthNames[parseInt(month) - 1]} ${year}`;
    }

    // Calculate Comparison
    calculateComparison(period1, period2, type) {
        const categories = [...new Set(this.expenses.map(exp => exp.category))];
        const data = {};

        categories.forEach(cat => {
            const period1Expenses = this.expenses.filter(exp => {
                const period = type === 'year' ? exp.date.slice(0, 4) : exp.date.slice(0, 7);
                return period === period1 && exp.category === cat;
            });
            const period2Expenses = this.expenses.filter(exp => {
                const period = type === 'year' ? exp.date.slice(0, 4) : exp.date.slice(0, 7);
                return period === period2 && exp.category === cat;
            });

            const sum1 = period1Expenses.reduce((sum, exp) => sum + exp.amount, 0);
            const sum2 = period2Expenses.reduce((sum, exp) => sum + exp.amount, 0);
            const extra = sum1 - sum2;

            data[cat] = {
                current: sum1,
                previous: sum2,
                extra: extra
            };
        });

        return data;
    }

    // Populate Comparison Table
    populateComparisonTable(tableId, data, totalId) {
        const table = document.getElementById(tableId);
        const tbody = table.querySelector('tbody');
        const totalEl = document.getElementById(totalId);

        let totalCurrent = 0;
        let totalPrevious = 0;
        let totalExtra = 0;

        const rows = Object.entries(data).map(([cat, values]) => {
            totalCurrent += values.current;
            totalPrevious += values.previous;
            totalExtra += values.extra;
            return `
                <tr>
                    <td>${cat}</td>
                    <td>₹${values.current.toFixed(2)}</td>
                    <td>₹${values.previous.toFixed(2)}</td>
                    <td>₹${values.extra.toFixed(2)}</td>
                </tr>
            `;
        }).join('');

        tbody.innerHTML = rows + `
            <tr class="total-row">
                <td>Total</td>
                <td>₹${totalCurrent.toFixed(2)}</td>
                <td>₹${totalPrevious.toFixed(2)}</td>
                <td>₹${totalExtra.toFixed(2)}</td>
            </tr>
        `;
        totalEl.textContent = totalExtra.toFixed(2);
    }

    // Render Pagination
    renderPagination(totalPages) {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;

        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        const prevDisabled = this.currentPage === 1 ? 'disabled' : '';
        const nextDisabled = this.currentPage === totalPages ? 'disabled' : '';

        pagination.innerHTML = `
            <button class="btn btn-secondary" id="prevPage" ${prevDisabled}>Previous</button>
            <span>Page ${this.currentPage} of ${totalPages}</span>
            <button class="btn btn-secondary" id="nextPage" ${nextDisabled}>Next</button>
        `;

        // Add event listeners
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');

        if (prevBtn && !prevDisabled) {
            prevBtn.addEventListener('click', () => {
                this.currentPage--;
                this.renderExpenseListPage();
            });
        }
        if (nextBtn && !nextDisabled) {
            nextBtn.addEventListener('click', () => {
                this.currentPage++;
                this.renderExpenseListPage();
            });
        }
    }

    // Update Summary
    updateSummary() {
        const totals = this.calculateTotals();
        const totalAmountEl = document.getElementById('totalAmount');
        const monthAmountEl = document.getElementById('monthAmount');

        if (totalAmountEl) totalAmountEl.textContent = `₹${totals.total}`;
        if (monthAmountEl) monthAmountEl.textContent = `₹${totals.monthTotal}`;
    }

    // Render Expenses List
    renderExpensesList(items = null) {
        const expensesList = document.getElementById('expensesList');
        if (!expensesList) {
            return;
        }

        const filtered = items || this.getFilteredExpenses();

        if (this.expenses.length === 0) {
            // console.log('No expenses at all');
            expensesList.innerHTML = '<p class="empty-message">No expenses yet. Add one to get started!</p>';
            return;
        }

        if (filtered.length === 0) {
            // console.log('No filtered expenses');
            expensesList.innerHTML = '<p class="empty-message">No expenses match your filters. Try adjusting your search criteria.</p>';
            return;
        }

        // console.log('Rendering', filtered.length, 'expenses');
        expensesList.innerHTML = filtered.map(exp => this.createExpenseElement(exp)).join('');
    }

    // Create Expense Element
    createExpenseElement(expense) {
        const date = new Date(expense.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        return `
            <div class="expense-item">
                <div class="expense-details">
                    <div class="expense-description">${this.escapeHtml(expense.description)}</div>
                    <div class="expense-meta">
                        <span>🕓 ${formattedDate}</span>
                        <span class="expense-category">${expense.category}</span>
                        <span>💳 ${expense.paymentMethod}</span>
                    </div>
                </div>
                <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="btn btn-delete" onclick="tracker.deleteExpense(${expense.id})">Delete</button>
                </div>
            </div>
        `;
    }

    // Render Category Statistics
    renderCategoryStats() {
        // console.log('Rendering category stats...');
        const statsSection = document.querySelector('.statistics-section');
        if (!statsSection) {
            // console.log('Statistics section not found');
            return;
        }

        const breakdown = this.calculateAllCategoryBreakdown();
        // console.log('Breakdown:', breakdown);

        if (Object.keys(breakdown).length === 0) {
            // console.log('No breakdown data, hiding stats section');
            statsSection.style.display = 'none';
            return;
        }

        // console.log('Showing stats section');
        statsSection.style.display = 'block';
        const statsContainer = document.getElementById('categoryStats');
        const canvas = document.getElementById('categoryPieChart');

        if (!canvas || !statsContainer) return;

        const ctx = canvas.getContext('2d');
        const total = Object.values(breakdown).reduce((sum, val) => sum + val, 0);

        // Destroy existing chart
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }

        // Create pie chart
        try {
            if (typeof Chart === 'undefined') {
                // console.error('Chart.js is not loaded');
                statsContainer.innerHTML = '<p class="empty-message">Chart library not loaded</p>';
                return;
            }

            // console.log('Creating chart with data:', Object.keys(breakdown), Object.values(breakdown));
            this.chart = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: Object.keys(breakdown),
                    datasets: [{
                        data: Object.values(breakdown),
                        backgroundColor: [
                            '#FF6384',
                            '#36A2EB',
                            '#FFCE56',
                            '#4BC0C0',
                            '#9966FF',
                            '#FF9F40',
                            '#FF6384',
                            '#C9CBCF',
                            '#FF5733',
                            '#33FF57',
                            '#3357FF',
                            '#F033FF'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        } catch (error) {
            // console.error('Error creating chart:', error);
            statsContainer.innerHTML = '<p class="empty-message">Error creating chart</p>';
            return;
        }

        const statsHtml = Object.entries(breakdown)
            .sort((a, b) => b[1] - a[1])
            .map(([category, amount]) => {
                const percentage = ((amount / total) * 100).toFixed(1);
                return `
                    <div class="category-stat">
                        <div class="category-stat-name">${category}</div>
                        <div class="category-stat-amount">₹${amount.toFixed(2)}</div>
                        <div class="category-stat-bar">
                            <div class="category-stat-fill" style="width: ${percentage}%"></div>
                        </div>
                        <small>${percentage}%</small>
                    </div>
                `;
            }).join('');

        statsContainer.innerHTML = statsHtml;
    }

    // Local Storage
    async saveToStorage() {
        try {
            if (typeof auth !== 'undefined' && auth.getCurrentUser()) {
                const userId = auth.getCurrentUser().id;
                const response = await fetch(`/api/expenses/${userId}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(this.expenses),
                });
                if (!response.ok) {
                    throw new Error('Failed to save expenses');
                }
            }
        } catch (error) {
            console.error('Error saving to storage:', error);
            alert('Failed to save expense. Please try again.');
        }
    }

    async loadFromStorage() {
        try {
            if (typeof auth !== 'undefined' && auth.getCurrentUser()) {
                const user = auth.getCurrentUser();
                const userId = user.id;
                const response = await fetch(`/api/expenses/${userId}`);
                if (response.ok) {
                    const data = await response.json();
                    this.expenses = Array.isArray(data) ? data : [];
                } else {
                    this.expenses = [];
                }
            } else {
                this.expenses = [];
            }
        } catch (error) {
            console.error('Error loading from storage:', error);
            this.expenses = [];
        }
    }

    // Set today's date in the date input
    setTodayDate() {
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.value = today;
        }
    }

    // Security: Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app
let tracker;
document.addEventListener('DOMContentLoaded', () => {
    tracker = new ExpenseTracker();
});


