import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, TrendingUp, Users, AlertTriangle, CheckCircle, 
  Clock, Settings, Shield, Database, FileText, Activity,
  Eye, Edit, Trash2, Plus, Download, Filter, Search, Loader2
} from 'lucide-react';
import { assessmentService, AssessmentType, Assessment } from '@/services/assessmentService';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface SystemMetrics {
  total_assessments: number;
  assessments_this_month: number;
  active_users: number;
  completion_rate: number;
  average_score: number;
  risk_distribution: {
    minimal: number;
    mild: number;
    moderate: number;
    severe: number;
  };
}

interface AssessmentTypeStats {
  assessment_type: AssessmentType;
  total_completed: number;
  average_score: number;
  completion_rate: number;
  risk_levels: {
    minimal: number;
    mild: number;
    moderate: number;
    severe: number;
  };
}

interface UserActivity {
  user_id: number;
  user_email: string;
  user_role: string;
  last_assessment: string;
  total_assessments: number;
  risk_status: string;
  needs_attention: boolean;
}

const AdminAssessmentOversight: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [assessmentStats, setAssessmentStats] = useState<AssessmentTypeStats[]>([]);
  const [userActivity, setUserActivity] = useState<UserActivity[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [recentAssessments, setRecentAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState<string>('all');

  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [types, history] = await Promise.all([
        assessmentService.getAssessmentTypes(),
        assessmentService.getAssessmentHistory(),
      ]);
      
      setAssessmentTypes(Array.isArray(types) ? types : []);
      setRecentAssessments(Array.isArray(history) ? history : []);
      
      // Generate mock admin data
      setMetrics(generateSystemMetrics(history));
      setAssessmentStats(generateAssessmentStats(types, history));
      setUserActivity(generateUserActivity());
      
    } catch (error) {
      console.error('Failed to load admin data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load assessment oversight data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateSystemMetrics = (assessments: Assessment[]): SystemMetrics => {
    const currentMonth = new Date().getMonth();
    const thisMonthAssessments = assessments.filter(a => 
      new Date(a.completed_at).getMonth() === currentMonth
    );

    const riskCounts = assessments.reduce((acc, assessment) => {
      acc[assessment.risk_level] = (acc[assessment.risk_level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total_assessments: assessments.length,
      assessments_this_month: thisMonthAssessments.length,
      active_users: 156, // Mock data
      completion_rate: 87.5,
      average_score: assessments.reduce((sum, a) => sum + a.total_score, 0) / assessments.length || 0,
      risk_distribution: {
        minimal: riskCounts.minimal || 0,
        mild: riskCounts.mild || 0,
        moderate: riskCounts.moderate || 0,
        severe: riskCounts.severe || 0
      }
    };
  };

  const generateAssessmentStats = (types: AssessmentType[], assessments: Assessment[]): AssessmentTypeStats[] => {
    return types.map(type => {
      const typeAssessments = assessments.filter(a => a.assessment_type.id === type.id);
      const riskCounts = typeAssessments.reduce((acc, assessment) => {
        acc[assessment.risk_level] = (acc[assessment.risk_level] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        assessment_type: type,
        total_completed: typeAssessments.length,
        average_score: typeAssessments.reduce((sum, a) => sum + a.total_score, 0) / typeAssessments.length || 0,
        completion_rate: Math.random() * 20 + 80, // Mock completion rate
        risk_levels: {
          minimal: riskCounts.minimal || 0,
          mild: riskCounts.mild || 0,
          moderate: riskCounts.moderate || 0,
          severe: riskCounts.severe || 0
        }
      };
    });
  };

  const generateUserActivity = (): UserActivity[] => {
    return [
      {
        user_id: 1,
        user_email: 'user1@example.com',
        user_role: 'user',
        last_assessment: '2024-01-20',
        total_assessments: 3,
        risk_status: 'moderate',
        needs_attention: true
      },
      {
        user_id: 2,
        user_email: 'user2@example.com',
        user_role: 'user',
        last_assessment: '2024-01-18',
        total_assessments: 5,
        risk_status: 'mild',
        needs_attention: false
      },
      {
        user_id: 3,
        user_email: 'guide1@example.com',
        user_role: 'guide',
        last_assessment: '2024-01-15',
        total_assessments: 2,
        risk_status: 'minimal',
        needs_attention: false
      }
    ];
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'minimal':
        return 'bg-green-100 text-green-800';
      case 'mild':
        return 'bg-blue-100 text-blue-800';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800';
      case 'severe':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const exportData = () => {
    // Mock export functionality
    toast({
      title: 'Export Started',
      description: 'Assessment data export will be available for download shortly.',
    });
  };

  const filteredUsers = userActivity.filter(user => {
    const matchesSearch = user.user_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterRisk === 'all' || user.risk_status === filterRisk;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-healthcare-primary" />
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
        {/* Header */}
        <div className="mb-8 mt-4 sm:mt-6 md:mt-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Assessment Oversight
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">
                System-wide assessment analytics and management
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportData}>
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button className="bg-healthcare-primary hover:bg-blue-700">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>

        {/* System Metrics */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.total_assessments}</div>
                <p className="text-xs text-muted-foreground">
                  +{metrics.assessments_this_month} this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.active_users}</div>
                <p className="text-xs text-muted-foreground">
                  Platform users
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.completion_rate}%</div>
                <p className="text-xs text-muted-foreground">
                  Assessment completion
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.average_score.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">
                  Across all assessments
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Risk Users</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {metrics.risk_distribution.severe + metrics.risk_distribution.moderate}
                </div>
                <p className="text-xs text-muted-foreground">
                  Need attention
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="assessments">Assessment Types</TabsTrigger>
            <TabsTrigger value="users">User Activity</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Risk Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Risk Level Distribution</CardTitle>
                  <CardDescription>Current user risk assessment breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  {metrics && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Minimal Risk</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${(metrics.risk_distribution.minimal / metrics.total_assessments) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{metrics.risk_distribution.minimal}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Mild Risk</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(metrics.risk_distribution.mild / metrics.total_assessments) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{metrics.risk_distribution.mild}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Moderate Risk</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-yellow-600 h-2 rounded-full" 
                              style={{ width: `${(metrics.risk_distribution.moderate / metrics.total_assessments) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{metrics.risk_distribution.moderate}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Severe Risk</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-red-600 h-2 rounded-full" 
                              style={{ width: `${(metrics.risk_distribution.severe / metrics.total_assessments) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{metrics.risk_distribution.severe}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Assessment Activity</CardTitle>
                  <CardDescription>Latest completed assessments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentAssessments.slice(0, 5).map((assessment) => (
                      <div key={assessment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{assessment.assessment_type.display_name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(assessment.completed_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getRiskColor(assessment.risk_level)}>
                            {assessment.risk_level}
                          </Badge>
                          <span className="text-sm font-medium">
                            {assessment.total_score}/{assessment.assessment_type.max_score}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>System Alerts</CardTitle>
                <CardDescription>Important notifications requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert className="border-red-200 bg-red-50">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                      <strong>High Risk Users:</strong> 3 users have scored in the severe risk category in the past week.
                      Consider immediate follow-up.
                    </AlertDescription>
                  </Alert>
                  <Alert className="border-yellow-200 bg-yellow-50">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <AlertDescription className="text-yellow-800">
                      <strong>Completion Rate:</strong> Assessment completion rate has dropped by 5% this month.
                      Review user engagement strategies.
                    </AlertDescription>
                  </Alert>
                  <Alert className="border-blue-200 bg-blue-50">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      <strong>System Update:</strong> New assessment scoring algorithms will be deployed next week.
                      Review documentation for changes.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessment Types Tab */}
          <TabsContent value="assessments" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Assessment Type Performance</CardTitle>
                    <CardDescription>Statistics for each assessment type</CardDescription>
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Assessment Type
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assessmentStats.map((stat) => (
                    <div key={stat.assessment_type.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold">{stat.assessment_type.display_name}</h3>
                          <p className="text-sm text-gray-600">{stat.assessment_type.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.total_completed}</div>
                          <div className="text-xs text-gray-500">Completed</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.average_score.toFixed(1)}</div>
                          <div className="text-xs text-gray-500">Avg Score</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.completion_rate.toFixed(1)}%</div>
                          <div className="text-xs text-gray-500">Completion Rate</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">
                            {stat.risk_levels.severe + stat.risk_levels.moderate}
                          </div>
                          <div className="text-xs text-gray-500">High Risk</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Activity Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Activity Monitoring</CardTitle>
                <CardDescription>Track user engagement and risk levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={filterRisk === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilterRisk('all')}
                    >
                      All
                    </Button>
                    <Button
                      variant={filterRisk === 'severe' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilterRisk('severe')}
                    >
                      High Risk
                    </Button>
                    <Button
                      variant={filterRisk === 'moderate' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilterRisk('moderate')}
                    >
                      Moderate Risk
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredUsers.map((user) => (
                    <div key={user.user_id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${user.needs_attention ? 'bg-red-500' : 'bg-green-500'}`}></div>
                          <div>
                            <h4 className="font-semibold">{user.user_email}</h4>
                            <p className="text-sm text-gray-600">Role: {user.user_role}</p>
                            <p className="text-sm text-gray-500">
                              Last assessment: {user.last_assessment} • Total: {user.total_assessments}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getRiskColor(user.risk_status)}>
                            {user.risk_status} risk
                          </Badge>
                          {user.needs_attention && (
                            <Badge variant="destructive">
                              Needs Attention
                            </Badge>
                          )}
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            View Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Advanced Analytics</CardTitle>
                <CardDescription>Detailed insights and trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <Alert>
                    <BarChart3 className="h-4 w-4" />
                    <AlertDescription>
                      Advanced analytics dashboard with interactive charts and detailed reporting will be available here.
                      This includes trend analysis, predictive insights, and custom report generation.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Monthly Trends</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                          <p className="text-gray-500">Chart placeholder - Monthly assessment trends</p>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Risk Level Trends</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                          <p className="text-gray-500">Chart placeholder - Risk level distribution over time</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
};

export default AdminAssessmentOversight;
