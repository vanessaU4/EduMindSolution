import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, Users, AlertTriangle, BarChart3, 
  Settings, Database, Activity, TrendingUp, 
  FileText, Clock, CheckCircle, ArrowRight, HelpCircle,
  MessageSquare, UserCheck, Lock
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalGuides: 0,
    totalAssessments: 0,
    systemAlerts: 0,
    contentReports: 0,
    systemHealth: 'healthy',
    recentActivities: []
  });

  // Admin-only quick actions
  const quickActions = [
    {
      title: 'User Management',
      description: 'Manage users, roles & permissions',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      path: '/admin/users',
    },
    {
      title: 'Content Moderation',
      description: 'Review flagged content',
      icon: MessageSquare,
      color: 'bg-purple-100 text-purple-600',
      path: '/admin/moderation',
    },
    {
      title: 'System Settings',
      description: 'Configure platform settings',
      icon: Settings,
      color: 'bg-gray-100 text-gray-600',
      path: '/admin/settings',
    },
    {
      title: 'Analytics & Reports',
      description: 'View platform analytics',
      icon: BarChart3,
      color: 'bg-green-100 text-green-600',
      path: '/admin/analytics',
    },
    {
      title: 'Assessment Management',
      description: 'Manage assessment types',
      icon: FileText,
      color: 'bg-indigo-100 text-indigo-600',
      path: '/admin/assessments',
    },
    {
      title: 'Security & Compliance',
      description: 'Monitor security & compliance',
      icon: Shield,
      color: 'bg-red-100 text-red-600',
      path: '/admin/security',
    },
    {
      title: 'Question Manager',
      description: 'Manage assessment questions',
      icon: HelpCircle,
      color: 'bg-purple-100 text-purple-600',
      path: '/assessments/questions',
    },
    {
      title: 'Question Analytics',
      description: 'View question performance insights',
      icon: BarChart3,
      color: 'bg-green-100 text-green-600',
      path: '/assessments/analytics',
    },
  ];

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch real admin dashboard data from API
      const [usersResponse, assessmentsResponse, systemResponse] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/accounts/admin/stats/`),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/assessments/admin/stats/`),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/admin/system/stats/`)
      ]);

      let dashboardStats = {
        totalUsers: 0,
        activeUsers: 0,
        totalGuides: 0,
        totalAssessments: 0,
        systemAlerts: 0,
        contentReports: 0,
        systemHealth: 'healthy',
        recentActivities: []
      };

      if (usersResponse.ok) {
        const userData = await usersResponse.json();
        dashboardStats.totalUsers = userData.total_users || 0;
        dashboardStats.activeUsers = userData.active_users || 0;
        dashboardStats.totalGuides = userData.total_guides || 0;
      }

      if (assessmentsResponse.ok) {
        const assessmentData = await assessmentsResponse.json();
        dashboardStats.totalAssessments = assessmentData.total_assessments || 0;
      }

      if (systemResponse.ok) {
        const systemData = await systemResponse.json();
        dashboardStats.systemAlerts = systemData.alerts || 0;
        dashboardStats.contentReports = systemData.content_reports || 0;
        dashboardStats.systemHealth = systemData.health_status || 'healthy';
        dashboardStats.recentActivities = systemData.recent_activities || [];
      }

      setDashboardData(dashboardStats);

      toast({
        title: 'Admin Dashboard Updated',
        description: 'System overview loaded successfully',
        variant: 'default',
      });
    } catch (error) {
      console.error('Failed to load admin dashboard data:', error);
      toast({
        title: 'Notice',
        description: 'Using offline data - backend may not be running',
        variant: 'default',
      });
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { 
      label: 'Total Users', 
      value: dashboardData.totalUsers.toString(), 
      icon: Users, 
      color: 'text-blue-600',
      change: '+12%',
      changeType: 'positive'
    },
    { 
      label: 'Active Users', 
      value: dashboardData.activeUsers.toString(), 
      icon: Activity, 
      color: 'text-green-600',
      change: '+8%',
      changeType: 'positive'
    },
    { 
      label: 'Total Guides', 
      value: dashboardData.totalGuides.toString(), 
      icon: UserCheck, 
      color: 'text-purple-600',
      change: '+3%',
      changeType: 'positive'
    },
    { 
      label: 'System Alerts', 
      value: dashboardData.systemAlerts.toString(), 
      icon: AlertTriangle, 
      color: 'text-red-600',
      change: '-2%',
      changeType: 'negative'
    },
  ];

  const systemHealthColor = dashboardData.systemHealth === 'healthy' ? 'text-green-600' : 'text-red-600';
  const systemHealthBg = dashboardData.systemHealth === 'healthy' ? 'bg-green-50' : 'bg-red-50';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-healthcare-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pt-16 sm:pt-20 md:pt-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Welcome Section */}
        <div className="mb-8 mt-4 sm:mt-6 md:mt-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            System administration and platform management
          </p>
        </div>

        {/* System Health Alert */}
        <Card className={`mb-6 border-2 ${systemHealthBg} ${
          dashboardData.systemHealth === 'healthy' ? 'border-green-200' : 'border-red-200'
        }`}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${systemHealthColor}`}>
              <Shield className="w-5 h-5" />
              System Health: {dashboardData.systemHealth.charAt(0).toUpperCase() + dashboardData.systemHealth.slice(1)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                Database: Online
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Security: Active
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Services: Running
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  <div className="text-right">
                    <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                    <Badge 
                      variant={stat.changeType === 'positive' ? 'default' : 'destructive'}
                      className="ml-2 text-xs"
                    >
                      {stat.change}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Administrative Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(action.path)}
                >
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${action.color} mr-3`}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{action.title}</h3>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Administrative Tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Platform Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Comprehensive analytics dashboard with user engagement, system performance, and outcome metrics
              </p>
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => navigate('/admin/analytics')}
              >
                View Analytics
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                Security & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Monitor security events, compliance status, and audit logs for HIPAA requirements
              </p>
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={() => navigate('/admin/security')}
              >
                Security Center
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
