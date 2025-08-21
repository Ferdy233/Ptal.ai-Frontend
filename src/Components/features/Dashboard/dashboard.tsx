import React, { useState, useEffect } from 'react';
import Sidebar from '../../common/Sidebar/Sidebar'
import styles from '../../common/Sidebar/Sidebar.module.css';
import Header from '../../common/Header/Header'
import Headerstyles from '../../common/Header/Header.module.css';
import { useAuth } from '../../../contexts/AuthContext';
import {
  Search,
  Sun,
  Bell,
  TrendingUp,
  Heart,
  Users,
  Zap,
  Share2,
  DollarSign,
  CheckCircle
} from 'lucide-react';


// Metric Card Component
const MetricCard = ({ title, value, change, icon: Icon, iconColor }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-300 text-sm font-medium">{title}</h3>
        <Icon size={20} className={iconColor} />
      </div>
      <div className="text-2xl font-bold text-white mb-2">{value}</div>
      <div className="text-sm text-gray-400">{change}</div>
    </div>
  );
};

// Success Notification Component
const SuccessNotification = ({ userName }: { userName: string }) => {
  return (
    <div className="fixed top-20 right-6 bg-green-500 text-white px-4 py-3 rounded-lg flex items-center space-x-3 shadow-lg z-50">
      <CheckCircle size={20} />
      <div>
        <div className="font-semibold">Welcome back, {userName}!</div>
        <div className="text-sm">You have successfully logged in.</div>
      </div>
    </div>
  );
};

// Dashboard Content Component
const DashboardContent = ({ user }: { user: any }) => {
  return (
    <div className="p-6 space-y-6" style={{ marginLeft: '18rem', marginTop: '4rem', backgroundColor: '#111827', minHeight: '100vh' }}>
      {/* Page Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Dashboard Overview</h2>
        <p className="text-gray-400 mt-2">Welcome back, {user?.full_name || 'User'}! Here's your social media automation summary.</p>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard
          title="Total Views"
          value="1.2M"
          change="+15% from last month"
          icon={TrendingUp}
          iconColor="text-blue-400"
        />
        
        <MetricCard
          title="Total Likes"
          value="850K"
          change="+12% from last month"
          icon={Heart}
          iconColor="text-pink-400"
        />
        
        <MetricCard
          title="Followers"
          value="120K"
          change="+8% from last month"
          icon={Users}
          iconColor="text-green-400"
        />
        
        <MetricCard
          title="Engagement Rate"
          value="5.8%"
          change="+0.5% from last month"
          icon={Zap}
          iconColor="text-yellow-400"
        />
        
        <MetricCard
          title="Viral Posts"
          value="23"
          change="+3 this week"
          icon={Share2}
          iconColor="text-purple-400"
        />
        
        <MetricCard
          title="Estimated Earnings"
          value="$1,250"
          change="+$200 this month"
          icon={DollarSign}
          iconColor="text-green-400"
        />
      </div>
    </div>
  );
};

// Main Dashboard Component
export default function PtalDashboard() {
  const { user } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);

  // Hide welcome notification after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-gray-900 min-h-screen">
      <Sidebar />
      <Header />

      {/* Welcome Notification */}
      {showWelcome && user && (
        <SuccessNotification userName={user.full_name} />
      )}

      {/* Dashboard Content */}
      <DashboardContent user={user} />
    </div>
  );
}