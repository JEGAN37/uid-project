# Donation Impact Reporting Dashboard

A comprehensive full-stack web application for managing donations, projects, and impact reporting with role-based access control.

## 🚀 Features

### Authentication & Authorization
- Secure JWT-based authentication
- Role-based access control (Admin, Donor, NGO)
- Protected routes and middleware
- Password hashing with bcrypt

### Forms & Workflow
- **4 Interconnected Forms** with multi-step validation:
  1. **Donor Registration & Donation Form** - Personal info, donation details, payment method
  2. **NGO Project Submission Form** - Project details, budget, timeline, impact metrics
  3. **Admin Fund Allocation Form** - Allocate donations to projects
  4. **NGO Impact Report Form** - Report achievements, stories, financial data

### Field Diversity (30+ fields)
- Text inputs, numbers, dropdowns, dates
- File uploads, checkboxes, radio buttons
- Dynamic arrays for budget breakdown, outcomes, stories
- Location coordinates, financial data

### Auto-Save Draft
- All forms auto-save to localStorage
- Data persists across browser sessions
- Resume forms after page refresh

### Analytics & Reports
- **4 Interactive Charts** using Recharts.js:
  1. Donation distribution by cause (Pie Chart)
  2. Monthly donation trends (Line Chart)
  3. Top donors by contribution (Bar Chart)
  4. Impact reports status (Stacked Chart)

### Role-Based Dashboards
- **Admin Dashboard**: User management, project approval, fund allocation, analytics
- **Donor Dashboard**: Donation history, impact tracking, quick actions
- **NGO Dashboard**: Project management, impact reporting, funding status

## 🛠 Tech Stack

### Frontend
- **React 18** with Vite
- **TailwindCSS** for styling
- **shadcn/ui** components
- **Redux Toolkit** for state management
- **Recharts.js** for data visualization
- **React Router** for navigation
- **Axios** for API calls

### Backend
- **Node.js** with Express
- **MongoDB Atlas** for database
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Mongoose** for ODM
- **Express Validator** for input validation

## 📁 Project Structure

```
donation-impact-dashboard/
├── backend/
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API endpoints
│   ├── middleware/       # Auth middleware
│   └── server.js        # Express server
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Redux store & slices
│   │   └── lib/         # Utilities
│   └── public/
└── package.json         # Root package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd donation-impact-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   - The MongoDB connection string is already configured
   - JWT secret is set in the backend code

4. **Start the application**
   ```bash
   npm run dev
   ```

   This will start both frontend (http://localhost:5173) and backend (http://localhost:5000)

### Manual Setup (Alternative)

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🔐 User Roles & Access

### Admin
- Manage users and approve NGO registrations
- Review and approve projects
- Allocate funds to projects
- View comprehensive analytics
- Review impact reports

### Donor
- Make donations with detailed forms
- View donation history and impact
- Track funded projects
- Receive impact reports

### NGO
- Submit projects for funding
- Create detailed impact reports
- Track project funding
- Manage organization profile

## 📊 Database Models

### User
- Personal information, role, approval status
- Organization details for NGOs
- Address and contact information

### Donation
- Amount, cause, payment method
- Donor information, transaction details
- Fund allocation to projects

### Project
- Title, description, category
- Budget, timeline, location
- Status, approval workflow
- Impact metrics and outcomes

### Impact Report
- Project achievements and challenges
- Beneficiary stories and media
- Financial reporting
- Lessons learned and recommendations

## 🎨 UI/UX Features

- **Responsive Design** - Works on all device sizes
- **Clean Interface** - Modern, intuitive design
- **Multi-step Forms** - Guided user experience
- **Auto-save** - Never lose progress
- **Real-time Validation** - Immediate feedback
- **Interactive Charts** - Visual data representation
- **Role-based Navigation** - Contextual menus

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Donors
- `POST /api/donors/donate` - Create donation
- `GET /api/donors/my-donations` - Get donor's donations
- `GET /api/donors/donation-stats` - Get donation statistics

### NGOs
- `POST /api/ngos/projects` - Create project
- `GET /api/ngos/projects` - Get NGO's projects
- `POST /api/ngos/impact-reports` - Submit impact report

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/approve` - Approve/reject user
- `POST /api/admin/fund-allocation` - Allocate funds
- `GET /api/admin/dashboard-stats` - Get admin statistics

### Analytics
- `GET /api/analytics/overview` - Get comprehensive analytics
- `GET /api/analytics/donation-distribution` - Donation by cause
- `GET /api/analytics/monthly-trends` - Monthly trends
- `GET /api/analytics/top-donors` - Top donors

## 🚀 Deployment

### Backend Deployment
1. Deploy to platforms like Heroku, Railway, or DigitalOcean
2. Set environment variables:
   - `PORT`
   - `JWT_SECRET`
   - `MONGODB_URI`

### Frontend Deployment
1. Build the project: `npm run build`
2. Deploy to Vercel, Netlify, or similar platforms
3. Update API URLs in the frontend code

## 📝 Form Features

### Auto-Save Functionality
- All forms automatically save to localStorage
- Data persists across browser sessions
- Users can resume forms after interruption

### Validation
- Real-time field validation
- Step-by-step form validation
- Custom error messages
- Required field indicators

### Multi-step Process
- Progress indicators
- Previous/Next navigation
- Step validation before proceeding
- Review step before submission

## 📊 Analytics Features

### Charts Implemented
1. **Pie Chart** - Donation distribution by cause
2. **Line Chart** - Monthly donation trends
3. **Bar Chart** - Top donors by contribution
4. **Stacked Chart** - Impact reports status

### Data Insights
- Real-time statistics
- Trend analysis
- Performance metrics
- Impact measurement

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Protected API routes
- CORS configuration

## 🎯 Future Enhancements

- Email notifications
- File upload functionality
- Advanced reporting
- Mobile app
- Payment gateway integration
- Real-time notifications
- Advanced analytics
- Multi-language support

## 📞 Support

For support or questions, please contact the development team.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for social impact and transparency in charitable giving.**
