# LMS Academy - Learning Management System

A comprehensive Learning Management System built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

### Role-Based Dashboards

#### Admin Dashboard
- View total students, teachers, courses, and revenue
- Monitor active enrollments and pending payments
- Track recent courses and top instructors
- System performance metrics

#### Teacher Dashboard
- Manage personal courses
- View total students across all courses
- Review pending assignment submissions
- Track student progress and engagement

#### Student Dashboard
- View enrolled courses with progress tracking
- Access upcoming assignments with due dates
- Monitor learning streaks and achievements
- Track certificates and performance metrics

## Getting Started

### Prerequisites
- Node.js installed
- Supabase account (database is already configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. The environment variables are already configured in `.env`:
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY

3. Run the development server (handled automatically)

## User Roles

The system supports three user roles:

1. **Admin** - Full system access with management capabilities
2. **Teacher** - Course creation and student management
3. **Student** - Course enrollment and learning progress tracking

## How to Use

### Creating an Account

1. On the login page, click "Sign Up"
2. Select your role (Admin, Teacher, or Student)
3. Enter your full name, email, and password
4. Click "Sign Up"

### Logging In

1. Select your role
2. Enter your email and password
3. Click "Login"

You will be redirected to your role-specific dashboard.

## Database Schema

The application uses the following main tables:
- `profiles` - User information with roles
- `courses` - Course details and metadata
- `enrollments` - Student-course relationships
- `assignments` - Course assignments
- `submissions` - Student assignment submissions
- `announcements` - System-wide announcements
- `payments` - Payment tracking

All tables have Row Level Security (RLS) enabled for data protection.

## Design Features

- Green-themed modern UI matching the reference design
- Responsive layout for all screen sizes
- Gradient cards and smooth transitions
- Role-specific navigation in sidebar
- Real-time data from Supabase
- Secure authentication and authorization

## Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Build Tool**: Vite
