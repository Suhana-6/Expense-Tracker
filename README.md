# 💰 Expense Tracker

A modern, fully responsive expense tracking web application built with HTML, CSS, and JavaScript. Track your daily expenses, categorize them, visualize spending patterns, and compare expenses across different time periods with a professional user interface.

## ✨ Features

### 🔐 **Authentication & Security**
- Secure user authentication with login/registration
- Session management with automatic logout
- User-specific data isolation
- XSS protection and input validation

### 💳 **Expense Management**
- ➕ Add expenses with detailed information (description, amount, category, date, payment method)
- 📝 Edit and delete expenses with confirmation dialogs
- 📄 Paginated expense list (10 items per page)
- 🔍 Advanced filtering by category and date range
- 📊 Real-time expense summaries and statistics

### 📈 **Analytics & Visualization**
- Interactive pie chart for category-wise spending breakdown
- 📅 Year-over-year and month-over-month expense comparisons
- 📊 Detailed comparison tables with extra cost calculations
- 💰 Summary cards showing total expenses, monthly totals, and expense counts
- 📈 Visual progress bars for category statistics

### 📱 **User Experience**
- 🎨 Professional, modern UI with gradient themes
- 📱 Fully responsive design for all devices (mobile, tablet, desktop)
- ⚡ Fast, smooth animations and transitions
- 🎯 Touch-friendly interface for mobile devices
- 🌙 Intuitive navigation between pages

### 💾 **Data Management**
- Persistent JSON-based storage
- Automatic data backup and recovery
- No external database dependencies
- Cross-session data persistence

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation & Setup

1. **Clone or Download** the repository
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start the Server**:
   ```bash
   npm start
   # or
   node server.js
   ```
4. **Open in Browser**:
   Navigate to `http://localhost:3000`

5. **Login**:
   - **Demo Account**: Username: `demo`, Password: `demo123`
   - **New Account**: Click "Register here" to create an account

## 📋 How to Use

### 1. **Dashboard Overview**
- View expense summaries and category breakdown
- Access all main features through header buttons
- Responsive cards showing total expenses, monthly expenses, and expense count

### 2. **Adding Expenses**
- Click "Add New Expense" button
- Fill in expense details:
  - **Description**: Expense purpose
  - **Amount**: Cost in ₹ (Indian Rupees)
  - **Category**: Predefined categories with emojis
  - **Date**: Expense date
  - **Payment Method**: Cash, Card, Online, etc.
- Automatic redirect to dashboard after saving

### 3. **Expense List & Filtering**
- Click "View Expenses" to see paginated list (10 items per page)
- Filter by category and date range
- Sort by date (newest first)
- Delete expenses with confirmation

### 4. **Expense Comparison**
- Click "Compare Expenses" for advanced analytics
- **Year-wise Comparison**: Compare spending between two years
- **Month-wise Comparison**: Compare spending between two months
- Detailed tables showing category breakdowns and extra costs
- Visual indicators for spending differences

### 5. **Navigation**
- Seamless navigation between all pages
- Consistent header with action buttons
- Automatic redirects after actions

## 📂 Project Structure

```
expense-tracker/
├── 📄 index.html              # Dashboard/Home page
├── 📄 login.html              # Authentication page
├── 📄 add-expense.html        # Add expense form
├── 📄 expense-list.html       # Paginated expense list with filters
├── 📄 expense-comparison.html # Year/month comparison analytics
├── 🎨 styles.css              # Responsive styling for all pages
├── ⚙️ script.js               # Main application logic
├── 🔐 auth.js                 # Authentication & session management
├── 🖥️ server.js               # Node.js Express server
├── 📦 package.json            # Dependencies & scripts
├── 💾 expenses_data.json      # User data storage (auto-generated)
├── 📖 README.md               # Documentation
└── 🚫 .gitignore             # Git ignore rules
```

## 🏷️ Available Categories

| Category | Description | Emoji |
|----------|-------------|-------|
| Food | Restaurants, groceries, snacks | 🍔 |
| Transport | Gas, public transit, taxis | 🚗 |
| Entertainment | Movies, games, events | 🎬 |
| Shopping | Clothes, electronics, household | 🛒 |
| Utilities | Electricity, water, internet | ⚡ |
| Health | Medical, pharmacy | 🏥 |
| Education | Courses, books, tuition | 📚 |
| Other | Miscellaneous | 📌 |

## 💳 Payment Methods

- 💵 **Cash** - Physical currency
- 💳 **Credit Card** - Credit card payments
- 🏧 **Debit Card** - Debit card transactions
- 💻 **Online** - Digital payments (UPI, wallets, etc.)

## 🛠️ Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Visualization**: Chart.js
- **Data Storage**: JSON file-based
- **Styling**: Modern CSS with Flexbox/Grid, responsive design
- **Security**: Session-based authentication, input sanitization

## 📱 Responsive Design

The application is fully responsive and optimized for:
- 📱 **Mobile Phones** (320px - 480px)
- 📲 **Tablets** (481px - 768px)
- 💻 **Laptops** (769px - 1024px)
- 🖥️ **Desktops** (1025px+)

Features include:
- Adaptive layouts that adjust to screen size
- Touch-friendly buttons (minimum 44px height)
- Optimized typography scaling
- Horizontal scrolling tables on small screens
- Collapsible navigation elements

## 🔧 Development

### Available Scripts

```bash
npm start          # Start the development server
npm install        # Install dependencies
node server.js     # Alternative server start
```

### Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Security Features

- **User Authentication**: Secure login/registration system
- **Session Management**: Automatic session handling
- **XSS Protection**: HTML entity escaping
- **Input Validation**: Client-side form validation
- **Data Isolation**: User-specific data separation
- **Secure Logout**: Complete session cleanup

## 📊 Data Persistence

- **Storage**: JSON file-based (`expenses_data.json`)
- **Backup**: Automatic saving on every action
- **Recovery**: Data persists across sessions
- **User Isolation**: Each user has separate data storage
- **No External Dependencies**: Works offline after initial load

## 🎯 Best Practices

1. **Consistent Categorization**: Use the same categories for similar expenses
2. **Detailed Descriptions**: Add specific descriptions for better tracking
3. **Regular Reviews**: Check analytics regularly to identify patterns
4. **Set Budgets**: Use monthly totals to establish spending limits
5. **Data Backup**: Consider periodic data exports for safety

## 🐛 Troubleshooting

### Common Issues

**❌ Login Problems?**
- Use demo account: `demo` / `demo123`
- Clear browser cache and cookies
- Try incognito/private mode

**❌ Data Not Saving?**
- Check server is running (`http://localhost:3000`)
- Verify user is logged in
- Check browser console for errors

**❌ Charts Not Loading?**
- Ensure internet connection for Chart.js
- Check browser console for JavaScript errors
- Refresh the page

**❌ Mobile Issues?**
- Ensure viewport meta tag is present
- Check for CSS conflicts
- Test on actual mobile device

## 🚀 Future Enhancements

- 📱 Progressive Web App (PWA) support
- ☁️ Cloud synchronization
- 📊 Advanced analytics and reports
- 🎯 Budget tracking and alerts
- 📥 CSV/PDF export functionality
- 🔐 Two-factor authentication
- 📌 Recurring expense templates
- 🏷️ Custom category creation
- 📅 Calendar view integration
- 💡 Spending insights and recommendations

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues, questions, or suggestions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review browser console for errors

---

**Built with ❤️ using modern web technologies**

This project is free to use and modify for personal or commercial purposes.

## Support

If you encounter any issues or have suggestions, feel free to improve the code!

---

**Happy Tracking! 💰✨**
