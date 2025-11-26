import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, BookOpen, DollarSign, TrendingUp, Award, Bell } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalRevenue: 0,
    activeEnrollments: 0,
    pendingPayments: 0,
  });

  const [recentCourses, setRecentCourses] = useState<any[]>([]);
  const [topInstructors, setTopInstructors] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const [studentsRes, teachersRes, coursesRes, paymentsRes, enrollmentsRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'student'),
      supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'teacher'),
      supabase.from('courses').select('id', { count: 'exact' }),
      supabase.from('payments').select('amount, status'),
      supabase.from('enrollments').select('id', { count: 'exact' }).eq('status', 'active'),
    ]);

    const totalRevenue = paymentsRes.data?.reduce((sum, p) => sum + (p.status === 'completed' ? Number(p.amount) : 0), 0) || 0;
    const pendingPayments = paymentsRes.data?.filter(p => p.status === 'pending').length || 0;

    setStats({
      totalStudents: studentsRes.count || 0,
      totalTeachers: teachersRes.count || 0,
      totalCourses: coursesRes.count || 0,
      totalRevenue,
      activeEnrollments: enrollmentsRes.count || 0,
      pendingPayments,
    });

    const { data: courses } = await supabase
      .from('courses')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(5);
    setRecentCourses(courses || []);

    const { data: instructors } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('role', 'teacher')
      .limit(5);
    setTopInstructors(instructors || []);
  };

  const statCards = [
    { icon: Users, label: 'Total Students', value: stats.totalStudents, color: 'from-blue-500 to-blue-600' },
    { icon: BookOpen, label: 'Total Courses', value: stats.totalCourses, color: 'from-green-500 to-green-600' },
    { icon: DollarSign, label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, color: 'from-emerald-500 to-emerald-600' },
    { icon: TrendingUp, label: 'Active Enrollments', value: stats.activeEnrollments, color: 'from-teal-500 to-teal-600' },
    { icon: Award, label: 'Total Teachers', value: stats.totalTeachers, color: 'from-green-600 to-green-700' },
    { icon: Bell, label: 'Pending Payments', value: stats.pendingPayments, color: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Courses</h2>
          <div className="space-y-4">
            {recentCourses.map((course) => (
              <div key={course.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                  {course.title.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{course.title}</h3>
                  <p className="text-sm text-gray-600">by {course.profiles?.full_name || 'Unknown'}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">${course.price}</p>
                  <p className="text-xs text-gray-500">{course.enrolled_count} enrolled</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Instructors</h2>
          <div className="space-y-4">
            {topInstructors.map((instructor, index) => (
              <div key={instructor.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold">
                  {instructor.full_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{instructor.full_name}</h3>
                  <p className="text-sm text-gray-600">{instructor.email}</p>
                </div>
                <div className="w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-sm">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">System Performance</h2>
            <p className="text-green-100">Everything is running smoothly. All systems operational.</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{((stats.activeEnrollments / (stats.totalStudents || 1)) * 100).toFixed(0)}%</div>
            <div className="text-green-100 text-sm mt-1">Student Engagement</div>
          </div>
        </div>
      </div>
    </div>
  );
}
