import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { BookOpen, Users, ClipboardList, TrendingUp, Calendar, Award } from 'lucide-react';

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    myCourses: 0,
    totalStudents: 0,
    pendingAssignments: 0,
    avgProgress: 0,
  });

  const [courses, setCourses] = useState<any[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.id) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    const [coursesRes, enrollmentsRes, submissionsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('instructor_id', profile?.id),
      supabase.from('enrollments').select('id, progress, course_id, courses!inner(instructor_id)').eq('courses.instructor_id', profile?.id),
      supabase.from('submissions').select('*, assignments(title, course_id, courses!inner(instructor_id)), profiles(full_name)').eq('assignments.courses.instructor_id', profile?.id).is('graded_at', null).limit(5),
    ]);

    const totalEnrolled = enrollmentsRes.data?.length || 0;
    const avgProgress = totalEnrolled > 0 ? enrollmentsRes.data?.reduce((sum, e) => sum + e.progress, 0) / totalEnrolled : 0;

    setStats({
      myCourses: coursesRes.data?.length || 0,
      totalStudents: totalEnrolled,
      pendingAssignments: submissionsRes.data?.length || 0,
      avgProgress: Math.round(avgProgress),
    });

    setCourses(coursesRes.data || []);
    setRecentSubmissions(submissionsRes.data || []);
  };

  const statCards = [
    { icon: BookOpen, label: 'My Courses', value: stats.myCourses, color: 'from-green-500 to-green-600' },
    { icon: Users, label: 'Total Students', value: stats.totalStudents, color: 'from-blue-500 to-blue-600' },
    { icon: ClipboardList, label: 'Pending Reviews', value: stats.pendingAssignments, color: 'from-orange-500 to-orange-600' },
    { icon: TrendingUp, label: 'Avg Progress', value: `${stats.avgProgress}%`, color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-gray-600 mt-1">Manage your courses and track student progress.</p>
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
              + New Course
            </button>
          </div>
          <div className="space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{course.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {course.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-600">
                      <Users size={16} className="inline mr-1" />
                      {course.enrolled_count} students
                    </span>
                  </div>
                  <span className="font-semibold text-green-600">${course.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Pending Submissions</h2>
          <div className="space-y-4">
            {recentSubmissions.map((submission) => (
              <div key={submission.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{submission.assignments?.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">by {submission.profiles?.full_name}</p>
                  </div>
                  <Award className="text-orange-500" size={20} />
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  Submitted {new Date(submission.submitted_at).toLocaleDateString()}
                </p>
                <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                  Grade Submission
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center gap-6">
          <Calendar size={48} />
          <div>
            <h2 className="text-2xl font-bold mb-2">Upcoming Schedule</h2>
            <p className="text-green-100">You have 3 classes scheduled for this week. Keep up the great work!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
