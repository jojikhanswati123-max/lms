import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { BookOpen, Award, Clock, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    completedCourses: 0,
    pendingAssignments: 0,
    avgProgress: 0,
  });

  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.id) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    const [enrollmentsRes, submissionsRes, assignmentsRes] = await Promise.all([
      supabase.from('enrollments').select('*, courses(*)').eq('student_id', profile?.id),
      supabase.from('submissions').select('id').eq('student_id', profile?.id),
      supabase.from('assignments').select('*, courses(title)').gte('due_date', new Date().toISOString()).order('due_date', { ascending: true }).limit(5),
    ]);

    const enrolledCourses = enrollmentsRes.data?.filter(e => e.status === 'active').length || 0;
    const completedCourses = enrollmentsRes.data?.filter(e => e.status === 'completed').length || 0;
    const avgProgress = enrollmentsRes.data?.length ? enrollmentsRes.data.reduce((sum, e) => sum + e.progress, 0) / enrollmentsRes.data.length : 0;

    const submittedAssignmentIds = new Set(submissionsRes.data?.map(s => s.id) || []);
    const pendingCount = assignmentsRes.data?.filter(a => !submittedAssignmentIds.has(a.id)).length || 0;

    setStats({
      enrolledCourses,
      completedCourses,
      pendingAssignments: pendingCount,
      avgProgress: Math.round(avgProgress),
    });

    setEnrollments(enrollmentsRes.data || []);
    setUpcomingAssignments(assignmentsRes.data || []);
  };

  const statCards = [
    { icon: BookOpen, label: 'Enrolled Courses', value: stats.enrolledCourses, color: 'from-green-500 to-green-600' },
    { icon: CheckCircle, label: 'Completed', value: stats.completedCourses, color: 'from-blue-500 to-blue-600' },
    { icon: Clock, label: 'Pending Tasks', value: stats.pendingAssignments, color: 'from-orange-500 to-orange-600' },
    { icon: TrendingUp, label: 'Avg Progress', value: `${stats.avgProgress}%`, color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="text-gray-600 mt-1">Continue your learning journey.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="text-white" size={20} />
                </div>
              </div>
              <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">My Courses</h2>
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
              Browse Courses
            </button>
          </div>
          <div className="space-y-4">
            {enrollments.filter(e => e.status === 'active').map((enrollment) => (
              <div key={enrollment.id} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{enrollment.courses?.title}</h3>
                  <Award className="text-green-600" size={20} />
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{enrollment.courses?.description}</p>
                <div className="mb-2">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-semibold text-green-600">{enrollment.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${enrollment.progress}%` }}
                    ></div>
                  </div>
                </div>
                <button className="w-full mt-3 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                  Continue Learning
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Upcoming Assignments</h2>
          <div className="space-y-4">
            {upcomingAssignments.map((assignment) => {
              const daysUntilDue = Math.ceil((new Date(assignment.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              const isUrgent = daysUntilDue <= 3;

              return (
                <div key={assignment.id} className={`p-4 rounded-lg border-2 ${
                  isUrgent ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{assignment.courses?.title}</p>
                    </div>
                    {isUrgent && <AlertCircle className="text-orange-500" size={20} />}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className={`text-sm font-medium ${isUrgent ? 'text-orange-600' : 'text-gray-600'}`}>
                      Due in {daysUntilDue} day{daysUntilDue !== 1 ? 's' : ''}
                    </span>
                    <span className="text-sm text-gray-600">Max: {assignment.max_score} pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl shadow-lg p-6 text-white">
          <BookOpen size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Learning Streak</h3>
          <p className="text-4xl font-bold mb-2">7 Days</p>
          <p className="text-green-100 text-sm">Keep up the great work!</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg p-6 text-white">
          <Award size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Certificates</h3>
          <p className="text-4xl font-bold mb-2">{stats.completedCourses}</p>
          <p className="text-blue-100 text-sm">Courses completed</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl shadow-lg p-6 text-white">
          <TrendingUp size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Performance</h3>
          <p className="text-4xl font-bold mb-2">{stats.avgProgress}%</p>
          <p className="text-emerald-100 text-sm">Average progress</p>
        </div>
      </div>
    </div>
  );
}
