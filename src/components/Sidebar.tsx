import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  FileText,
  ClipboardList,
  CreditCard,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface MenuItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  roles: string[];
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [activePath, setActivePath] = useState('dashboard');
  const { profile } = useAuth();

  const menuItems: MenuItem[] = [
    { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard', roles: ['admin', 'teacher', 'student'] },
    { icon: Users, label: 'Students', path: 'students', roles: ['admin', 'teacher'] },
    { icon: GraduationCap, label: 'Teachers', path: 'teachers', roles: ['admin'] },
    { icon: BookOpen, label: 'Courses', path: 'courses', roles: ['admin', 'teacher', 'student'] },
    { icon: ClipboardList, label: 'Assignments', path: 'assignments', roles: ['admin', 'teacher', 'student'] },
    { icon: Bell, label: 'Announcements', path: 'announcements', roles: ['admin', 'teacher', 'student'] },
    { icon: CreditCard, label: 'Payments', path: 'payments', roles: ['admin', 'student'] },
    { icon: FileText, label: 'Reports', path: 'reports', roles: ['admin', 'teacher'] },
    { icon: Settings, label: 'Settings', path: 'settings', roles: ['admin', 'teacher', 'student'] },
  ];

  const filteredItems = menuItems.filter((item) =>
    profile ? item.roles.includes(profile.role) : false
  );

  return (
    <div
      className={`bg-gradient-to-b from-green-800 to-green-900 text-white transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      } relative flex flex-col`}
    >
      <div className="p-6 flex items-center justify-between">
        {!collapsed && (
          <div>
            <h1 className="text-2xl font-bold">GradStudy</h1>
            <p className="text-green-200 text-sm mt-1">LMS Platform</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-8 bg-green-600 rounded-full p-1 hover:bg-green-500 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => setActivePath(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-green-600 shadow-lg'
                  : 'hover:bg-green-700/50'
              }`}
            >
              <Icon size={20} />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-4 border-t border-green-700">
          <div className="bg-green-700/50 rounded-lg p-4">
            <p className="text-sm font-medium mb-1">{profile?.full_name}</p>
            <p className="text-green-200 text-xs capitalize">{profile?.role}</p>
          </div>
        </div>
      )}
    </div>
  );
}
