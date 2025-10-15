import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  Calendar, 
  MessageSquare, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  BookOpen,
  Heart,
  Brain,
  Target,
  Settings,
  HelpCircle,
  BarChart3,
  Shield,
  FileText,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { RoleBasedActionButtons } from '@/components/Assessments';
import { guideService } from '@/services/guideService';
import { useToast } from '@/hooks/use-toast';

const GuideDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    activeClients: 0,
    pendingReviews: 0,
    crisisAlerts: 0,
    communityReports: 0,
    recentActivities: [],
    upcomingFollowUps: []
  });

  const quickActions = [
    {
      title: 'Client Management',
      description: 'View and manage clients',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      path: '/guide/clients',
    },
    {
      title: 'Crisis Alerts',
      description: 'Monitor urgent cases',
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
      path: '/guide/crisis-alerts',
    },
    {
      title: 'Content Moderation',
      description: 'Review community posts',
      icon: MessageSquare,
      color: 'bg-purple-100 text-purple-600',
      path: '/guide/moderation',
    },
    {
      title: 'Analytics',
      description: 'View insights & reports',
      icon: BarChart3,
      color: 'bg-green-100 text-green-600',
      path: '/guide/analytics',
    },
    {
      title: 'Question Manager',
      description: 'Manage assessment questions',
      icon: HelpCircle,
      color: 'bg-purple-100 text-purple-600',
      path: '/assessments/questions',
    },
  ];

  useEffect(() => {
    if (user?.role === 'guide') {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [clients, crisisAlerts, analytics] = await Promise.all([
        guideService.getClients(),
        guideService.getCrisisAlerts(),
        guideService.getAnalytics()
      ]);

      setDashboardData({
        activeClients: Array.isArray(clients) ? clients.length : 0,
        pendingReviews: 0, // Could be calculated from client assessments
        crisisAlerts: Array.isArray(crisisAlerts) ? crisisAlerts.filter(alert => alert.status === 'pending' || alert.status === 'in_progress').length : 0,
        communityReports: 0, // Would come from community moderation API
        recentActivities: [],
        upcomingFollowUps: []
      });

      toast({
        title: 'Dashboard Updated',
        description: 'Guide dashboard data loaded successfully',
        variant: 'default',
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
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
    { label: 'Active Clients', value: dashboardData.activeClients.toString(), icon: Users, color: 'text-blue-600' },
    { label: 'Pending Reviews', value: dashboardData.pendingReviews.toString(), icon: FileText, color: 'text-purple-600' },
    { label: 'Crisis Alerts', value: dashboardData.crisisAlerts.toString(), icon: AlertTriangle, color: 'text-red-600' },
    { label: 'Community Reports', value: dashboardData.communityReports.toString(), icon: MessageSquare, color: 'text-orange-600' },
  ];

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
            Welcome, {user?.first_name || user?.username}
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">Professional dashboard for mental health guides</p>
        </div>

        {/* Assessment Management Actions */}
        <RoleBasedActionButtons variant="default" className="mb-8" />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                </div>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(action.path)}
                >
                  <Link to="/assessments/questions" className="block">
                    <div className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                      <HelpCircle className="h-8 w-8 text-blue-600 mr-4" />
                      <div>
                        <h3 className="font-semibold text-gray-900">Question Manager</h3>
                        <p className="text-sm text-gray-600">Create and manage assessment questions</p>
                      </div>
                    </div>
                  </Link>
                  <Link to="/assessments/analytics" className="block">
                    <div className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                      <BarChart3 className="h-8 w-8 text-purple-600 mr-4" />
                      <div>
                        <h3 className="font-semibold text-gray-900">Question Analytics</h3>
                        <p className="text-sm text-gray-600">View question performance and insights</p>
                      </div>
                    </div>
                  </Link>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Professional Resources */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Professional Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Access clinical guidelines, best practices, and professional development materials
              </p>
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                View Resources
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Analytics & Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Review client progress, engagement metrics, and outcome data
              </p>
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={() => navigate('/guide/analytics')}
              >
                View Analytics
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default GuideDashboard;
