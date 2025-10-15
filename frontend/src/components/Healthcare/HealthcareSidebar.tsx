import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/app/store';
import { logout } from '@/features/auth/authSlice';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Heart,
  Shield,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Phone,
  AlertTriangle,
  Lock,
  ChevronDown,
  ChevronRight,
  Home,
  Brain,
  Users,
  Activity,
  BookOpen,
  FileText,
  LifeBuoy,
  UserCheck,
  BarChart3,
  MessageSquare,
  Target,
  Award,
  Calendar,
  Stethoscope,
  UserCog,
  Database,
  Minimize2,
  Maximize2,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requireAuth?: boolean;
  requireOnboarding?: boolean;
  children?: NavigationItem[];
}

const HealthcareSidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(['dashboard']);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionName) 
        ? prev.filter(s => s !== sectionName)
        : [...prev, sectionName]
    );
  };

  // Navigation structure based on user role
  const getNavigationItems = (): NavigationItem[] => {
    // Get role-appropriate dashboard URL
    const getDashboardHref = () => {
      if (user?.role === 'admin') return '/admin';
      if (user?.role === 'guide') return '/guide';
      return '/dashboard';
    };

    const baseItems: NavigationItem[] = [
      {
        name: 'Dashboard',
        href: getDashboardHref(),
        icon: Home,
        requireAuth: true,
        requireOnboarding: user?.role === 'user', // Only users need onboarding
      },
      {
        name: 'Assessments',
        href: '/assessments',
        icon: Brain,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Community',
        href: '/community',
        icon: Users,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Forums',
        href: '/community/forums',
        icon: MessageSquare,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Wellness',
        href: '/wellness',
        icon: Activity,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Mood Tracker',
        href: '/wellness/mood-tracker',
        icon: Target,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Education',
        href: '/education',
        icon: BookOpen,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Resources',
        href: '/resources',
        icon: FileText,
        requireAuth: true,
        requireOnboarding: true,
      },
      {
        name: 'Crisis Support',
        href: '/crisis',
        icon: LifeBuoy,
        requireAuth: true,
      },
      {
        name: 'Safety Planning',
        href: '/safety-plan',
        icon: Shield,
        requireAuth: true,
        requireOnboarding: true,
      },
    ];

    // Add role-specific items
    if (user?.role === 'guide') {
      baseItems.push(
        {
          name: 'Guide Dashboard',
          href: '/guide',
          icon: BarChart3,
          requireAuth: true,
        },
        {
          name: 'Client Management',
          href: '/guide/clients',
          icon: UserCheck,
          requireAuth: true,
        },
        {
          name: 'Crisis Alerts',
          href: '/guide/crisis-alerts',
          icon: AlertTriangle,
          requireAuth: true,
        },
        {
          name: 'Content Moderation',
          href: '/guide/moderation',
          icon: Shield,
          requireAuth: true,
        }
      );
    }

    if (user?.role === 'admin') {
      baseItems.push(
        {
          name: 'Admin Dashboard',
          href: '/admin',
          icon: BarChart3,
          requireAuth: true,
        },
        {
          name: 'User Management',
          href: '/admin/users',
          icon: UserCog,
          requireAuth: true,
        },
        {
          name: 'Content Management',
          href: '/admin/content',
          icon: FileText,
          requireAuth: true,
        },
        {
          name: 'Community Management',
          href: '/admin/community',
          icon: MessageSquare,
          requireAuth: true,
        },
        {
          name: 'Assessment Management',
          href: '/admin/assessments',
          icon: Brain,
          requireAuth: true,
        }
      );
    }

    // Common account links
    baseItems.push({ name: 'Profile', href: '/profile', icon: User, requireAuth: true });
    baseItems.push({ name: 'Settings', href: '/settings', icon: Settings, requireAuth: true });

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  const renderNavigationItem = (item: NavigationItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedSections.includes(item.name.toLowerCase());
    const isActive = isActivePath(item.href);
    const shouldShow = !item.requireAuth || (item.requireAuth && isAuthenticated);

    if (!shouldShow) return null;

    const itemClasses = `
      flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
      ${level > 0 ? 'ml-4 pl-6' : ''}
      ${isActive 
        ? 'bg-healthcare-primary text-white shadow-sm' 
        : 'text-gray-700 hover:bg-gray-100 hover:text-healthcare-primary'
      }
      ${isCollapsed && level === 0 ? 'justify-center' : 'justify-start'}
    `;

    if (hasChildren) {
      return (
        <Collapsible
          key={item.name}
          open={isExpanded}
          onOpenChange={() => toggleSection(item.name.toLowerCase())}
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className={itemClasses}
              aria-expanded={isExpanded}
              aria-label={`Toggle ${item.name} section`}
            >
              <item.icon className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'}`} />
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left">{item.name}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </>
              )}
            </Button>
          </CollapsibleTrigger>
          {!isCollapsed && (
            <CollapsibleContent className="space-y-1">
              {item.children?.map(child => renderNavigationItem(child, level + 1))}
            </CollapsibleContent>
          )}
        </Collapsible>
      );
    }

    const linkEl = (
      <Link
        key={item.name}
        to={item.href}
        className={itemClasses}
        aria-label={item.name}
        aria-current={isActive ? 'page' : undefined}
        data-active={isActive || undefined}
      >
        <item.icon className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'}`} />
        {!isCollapsed && <span>{item.name}</span>}
      </Link>
    );

    if (isCollapsed) {
      return (
        <Tooltip key={item.name}>
          <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
          <TooltipContent side="right">{item.name}</TooltipContent>
        </Tooltip>
      );
    }

    return linkEl;
  };

  return (
    <aside
      className={`
        fixed left-0 top-0 z-40 h-screen bg-white border-r border-gray-200 shadow-lg transition-all duration-300
        ${isCollapsed ? 'w-16' : 'w-64'}
      `}
      aria-label="Healthcare platform navigation"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!isCollapsed && (
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-8 h-8 bg-healthcare-primary rounded-lg">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900">EduMindSolutions</span>
              <span className="text-xs text-gray-500">Mental Health Platform</span>
            </div>
          </Link>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="p-2"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
        </Button>
      </div>

      {/* HIPAA Compliance Badge */}
      {!isCollapsed && (
        <div className="px-4 py-2">
          <Badge variant="outline" className="w-full justify-center hipaa-compliant">
            <Lock className="w-3 h-3 mr-1" />
            HIPAA Compliant
          </Badge>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-3 overflow-y-auto">
        {/* Group: Main */}
        {!isCollapsed && <div className="px-2 text-[10px] uppercase tracking-wide text-gray-500">Main</div>}
        <div className="space-y-1">
          {navigationItems
            .filter(i => ['Dashboard','Assessments','Community','Forums','Wellness','Mood Tracker'].includes(i.name))
            .map(item => renderNavigationItem(item))}
        </div>

        {/* Group: Learning & Resources */}
        {!isCollapsed && <div className="px-2 pt-2 text-[10px] uppercase tracking-wide text-gray-500">Learning & Resources</div>}
        <div className="space-y-1">
          {navigationItems
            .filter(i => ['Education','Resources'].includes(i.name))
            .map(item => renderNavigationItem(item))}
        </div>

        {/* Group: Safety */}
        {!isCollapsed && <div className="px-2 pt-2 text-[10px] uppercase tracking-wide text-gray-500">Safety</div>}
        <div className="space-y-1">
          {navigationItems
            .filter(i => ['Crisis Support','Safety Planning'].includes(i.name))
            .map(item => renderNavigationItem(item))}
        </div>

        {/* Guide Tools */}
        {user?.role === 'guide' && (
          <>
            {!isCollapsed && <div className="px-2 pt-2 text-[10px] uppercase tracking-wide text-gray-500">Guide Tools</div>}
            <div className="space-y-1">
              {navigationItems
                .filter(i => ['Guide Dashboard','Client Management','Crisis Alerts','Content Moderation'].includes(i.name))
                .map(item => renderNavigationItem(item))}
            </div>
          </>
        )}

        {/* Admin */}
        {user?.role === 'admin' && (
          <>
            {!isCollapsed && <div className="px-2 pt-2 text-[10px] uppercase tracking-wide text-gray-500">Administration</div>}
            <div className="space-y-1">
              {navigationItems
                .filter(i => ['Admin Dashboard','User Management','Content Management','Community Management','Assessment Management'].includes(i.name))
                .map(item => renderNavigationItem(item))}
            </div>
          </>
        )}

        {/* Account */}
        {!isCollapsed && <div className="px-2 pt-2 text-[10px] uppercase tracking-wide text-gray-500">Account</div>}
        <div className="space-y-1">
          {navigationItems
            .filter(i => ['Profile','Settings'].includes(i.name))
            .map(item => renderNavigationItem(item))}
        </div>
      </nav>

      {/* Profile footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={(user as any)?.avatar || ''} alt={user?.display_name || user?.username} />
              <AvatarFallback>{(user?.display_name || user?.username || 'U').slice(0,2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user?.display_name || user?.username}</div>
              <div className="text-xs text-gray-500 truncate">{user?.role?.toUpperCase()}</div>
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" asChild>
              <Link to="/profile">Profile</Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Logout">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

    </aside>
  );
};

export default HealthcareSidebar;
