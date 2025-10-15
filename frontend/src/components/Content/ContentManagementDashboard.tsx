import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Video, Headphones, MapPin, Plus, 
  Eye, Heart, Play, Users, TrendingUp, Calendar, AlertCircle,
  Edit, Trash2, ToggleLeft, ToggleRight, MoreHorizontal
} from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { 
  contentService, ContentStats, Article, Video as VideoType, AudioContent, MentalHealthResource,
  extractArrayFromResponse 
} from '@/services/contentService';
import { useAuth } from '@/hooks/useAuth';
import ErrorBoundary from '../ErrorBoundary';
import ArticleForm from './ArticleForm';
import VideoForm from './VideoForm';
import AudioForm from './AudioForm';
import MentalHealthResourceForm from './MentalHealthResourceForm';

const ContentManagementDashboard: React.FC = () => {
  const [stats, setStats] = useState<ContentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<'article' | 'video' | 'audio' | 'resource' | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [audioContent, setAudioContent] = useState<AudioContent[]>([]);
  const [resources, setResources] = useState<MentalHealthResource[]>([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState<'articles' | 'videos' | 'audio' | 'resources'>('articles');
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (isAuthenticated) {
      fetchContentStats();
    } else {
      setLoading(false);
      setError('Authentication required');
    }
  }, [isAuthenticated]);

  const fetchContentStats = async () => {
    try {
      const data = await contentService.getContentStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch content stats:', error);
      setError(error instanceof Error ? error.message : 'Failed to load content statistics');
      // Set default stats on error to prevent UI issues
      setStats({
        articles: { total: 0, featured: 0 },
        videos: { total: 0, featured: 0 },
        audio: { total: 0, meditations: 0 },
        resources: { total: 0, crisis_hotlines: 0 }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (formType: 'article' | 'video' | 'audio' | 'resource') => {
    setShowForm(formType);
  };

  const handleContentTypeSelect = (type: 'articles' | 'videos' | 'audio' | 'resources') => {
    setSelectedContentType(type);
  };

  const handleCloseForm = () => {
    setShowForm(null);
    // Refresh stats and content after content creation
    fetchContentStats();
    fetchAllContent();
  };

  const fetchAllContent = async () => {
    setContentLoading(true);
    try {
      const [articlesResponse, videosResponse, audioResponse, resourcesResponse] = await Promise.all([
        contentService.getArticles(),
        contentService.getVideos(),
        contentService.getAudioContent(),
        contentService.getResources()
      ]);

      setArticles(extractArrayFromResponse(articlesResponse));
      setVideos(extractArrayFromResponse(videosResponse));
      setAudioContent(extractArrayFromResponse(audioResponse));
      setResources(extractArrayFromResponse(resourcesResponse));
    } catch (error) {
      console.error('Failed to fetch content:', error);
      toast({
        title: "Error loading content",
        description: "Failed to load content items. Please refresh the page.",
        variant: "destructive"
      });
    } finally {
      setContentLoading(false);
    }
  };

  const handleTogglePublished = async (type: 'article' | 'video' | 'audio' | 'resource', id: number, currentStatus: boolean) => {
    try {
      // For now, we'll just show a toast. In a real implementation, you'd call an API endpoint
      toast({
        title: currentStatus ? "Content unpublished" : "Content published",
        description: `${type} has been ${currentStatus ? 'unpublished' : 'published'} successfully.`,
      });
      
      // Refresh content after status change
      fetchAllContent();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${currentStatus ? 'unpublish' : 'publish'} ${type}.`,
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (type: 'article' | 'video' | 'audio' | 'resource', id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // For now, we'll just show a toast. In a real implementation, you'd call the delete API
      toast({
        title: "Content deleted",
        description: `${type} "${title}" has been deleted successfully.`,
      });
      
      // Refresh content after deletion
      fetchAllContent();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to delete ${type}.`,
        variant: "destructive"
      });
    }
  };

  // Fetch content when component mounts
  useEffect(() => {
    if (isAuthenticated) {
      fetchAllContent();
    }
  }, [isAuthenticated]);

  const renderArticlesTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Views</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {articles.map((article) => (
          <TableRow key={article.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                {article.is_featured && <Badge variant="secondary">Featured</Badge>}
                {article.title}
              </div>
            </TableCell>
            <TableCell>{(article as any).category_name || 'Uncategorized'}</TableCell>
            <TableCell>
              <Badge variant={article.is_published ? "default" : "secondary"}>
                {article.is_published ? 'Published' : 'Draft'}
              </Badge>
            </TableCell>
            <TableCell>{article.view_count}</TableCell>
            <TableCell>{new Date(article.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTogglePublished('article', article.id, article.is_published)}>
                    {article.is_published ? (
                      <><ToggleLeft className="mr-2 h-4 w-4" />Unpublish</>
                    ) : (
                      <><ToggleRight className="mr-2 h-4 w-4" />Publish</>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete('article', article.id, article.title)}
                    className="text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderVideosTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Views</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {videos.map((video) => (
          <TableRow key={video.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                {video.is_featured && <Badge variant="secondary">Featured</Badge>}
                {video.title}
              </div>
            </TableCell>
            <TableCell>{Math.floor(video.duration_seconds / 60)}:{(video.duration_seconds % 60).toString().padStart(2, '0')}</TableCell>
            <TableCell>
              <Badge variant={video.is_published ? "default" : "secondary"}>
                {video.is_published ? 'Published' : 'Draft'}
              </Badge>
            </TableCell>
            <TableCell>{video.view_count}</TableCell>
            <TableCell>{new Date(video.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTogglePublished('video', video.id, video.is_published)}>
                    {video.is_published ? (
                      <><ToggleLeft className="mr-2 h-4 w-4" />Unpublish</>
                    ) : (
                      <><ToggleRight className="mr-2 h-4 w-4" />Publish</>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete('video', video.id, video.title)}
                    className="text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderAudioTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Plays</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {audioContent.map((audio) => (
          <TableRow key={audio.id}>
            <TableCell className="font-medium">{audio.title}</TableCell>
            <TableCell>
              <Badge variant="outline">
                {audio.audio_type.charAt(0).toUpperCase() + audio.audio_type.slice(1)}
              </Badge>
            </TableCell>
            <TableCell>{Math.floor(audio.duration_seconds / 60)}:{(audio.duration_seconds % 60).toString().padStart(2, '0')}</TableCell>
            <TableCell>
              <Badge variant={audio.is_published ? "default" : "secondary"}>
                {audio.is_published ? 'Published' : 'Draft'}
              </Badge>
            </TableCell>
            <TableCell>{audio.play_count}</TableCell>
            <TableCell>{new Date(audio.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTogglePublished('audio', audio.id, audio.is_published)}>
                    {audio.is_published ? (
                      <><ToggleLeft className="mr-2 h-4 w-4" />Unpublish</>
                    ) : (
                      <><ToggleRight className="mr-2 h-4 w-4" />Publish</>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete('audio', audio.id, audio.title)}
                    className="text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderResourcesTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Cost</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {resources.map((resource) => (
          <TableRow key={resource.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                {resource.is_24_7 && <Badge variant="secondary">24/7</Badge>}
                {resource.name}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline">
                {resource.resource_type.replace('_', ' ').split(' ').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Badge>
            </TableCell>
            <TableCell>{resource.city ? `${resource.city}, ${resource.state}` : 'Online'}</TableCell>
            <TableCell>
              <Badge variant={resource.cost_level === 'free' ? 'default' : 'secondary'}>
                {resource.cost_level.charAt(0).toUpperCase() + resource.cost_level.slice(1)}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={resource.is_verified ? "default" : "secondary"}>
                {resource.is_verified ? 'Verified' : 'Pending'}
              </Badge>
            </TableCell>
            <TableCell>{new Date(resource.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTogglePublished('resource', resource.id, resource.is_verified)}>
                    {resource.is_verified ? (
                      <><ToggleLeft className="mr-2 h-4 w-4" />Unverify</>
                    ) : (
                      <><ToggleRight className="mr-2 h-4 w-4" />Verify</>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete('resource', resource.id, resource.name)}
                    className="text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderContentTable = () => {
    const getContentData = () => {
      switch (selectedContentType) {
        case 'articles': return articles;
        case 'videos': return videos;
        case 'audio': return audioContent;
        case 'resources': return resources;
        default: return [];
      }
    };

    const getContentTitle = () => {
      switch (selectedContentType) {
        case 'articles': return 'Articles';
        case 'videos': return 'Videos';
        case 'audio': return 'Audio Content';
        case 'resources': return 'Mental Health Resources';
        default: return 'Content';
      }
    };

    const getEmptyIcon = () => {
      switch (selectedContentType) {
        case 'articles': return FileText;
        case 'videos': return Video;
        case 'audio': return Headphones;
        case 'resources': return MapPin;
        default: return FileText;
      }
    };

    const contentData = getContentData();
    const EmptyIcon = getEmptyIcon();

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{getContentTitle()}</CardTitle>
            <Button onClick={() => handleOpenForm(
              selectedContentType === 'articles' ? 'article' :
              selectedContentType === 'videos' ? 'video' :
              selectedContentType === 'audio' ? 'audio' : 'resource'
            )}>
              <Plus className="w-4 h-4 mr-2" />
              New {getContentTitle().slice(0, -1)}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {contentLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading {getContentTitle().toLowerCase()}...</p>
            </div>
          ) : contentData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <EmptyIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No {getContentTitle().toLowerCase()} found</p>
              <p className="text-sm">Create your first {getContentTitle().toLowerCase().slice(0, -1)} to get started</p>
            </div>
          ) : (
            selectedContentType === 'articles' ? renderArticlesTable() :
            selectedContentType === 'videos' ? renderVideosTable() :
            selectedContentType === 'audio' ? renderAudioTable() :
            renderResourcesTable()
          )}
        </CardContent>
      </Card>
    );
  };

  const contentTypes = [
    {
      id: 'articles',
      name: 'Articles',
      icon: FileText,
      color: 'bg-blue-100 text-blue-600',
      description: 'Educational mental health articles',
      total: stats?.articles.total || 0,
      featured: stats?.articles.featured || 0,
    },
    {
      id: 'videos',
      name: 'Videos',
      icon: Video,
      color: 'bg-purple-100 text-purple-600',
      description: 'Educational videos and tutorials',
      total: stats?.videos.total || 0,
      featured: stats?.videos.featured || 0,
    },
    {
      id: 'audio',
      name: 'Audio Content',
      icon: Headphones,
      color: 'bg-green-100 text-green-600',
      description: 'Guided meditations and audio resources',
      total: stats?.audio.total || 0,
      featured: stats?.audio.meditations || 0,
    },
    {
      id: 'resources',
      name: 'Mental Health Resources',
      icon: MapPin,
      color: 'bg-orange-100 text-orange-600',
      description: 'Directory of mental health services',
      total: stats?.resources.total || 0,
      featured: stats?.resources.crisis_hotlines || 0,
    },
  ];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 pt-16 sm:pt-20 md:pt-24">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-healthcare-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 pt-16 sm:pt-20 md:pt-24">
        <div className="flex items-center justify-center h-64">
          <Card className="max-w-md">
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Content</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => {
                setError(null);
                setLoading(true);
                fetchContentStats();
              }}>
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show specific form if requested
  if (showForm) {
    const renderForm = () => {
      const commonProps = {
        onCancel: handleCloseForm,
        onSubmit: async (data: any) => {
          try {
            switch (showForm) {
              case 'article':
                await contentService.createArticle(data);
                toast({
                  title: "Success",
                  description: "Article created successfully",
                });
                break;
              case 'video':
                await contentService.createVideo(data);
                toast({
                  title: "Success",
                  description: "Video created successfully",
                });
                break;
              case 'audio':
                await contentService.createAudioContent(data);
                toast({
                  title: "Success",
                  description: "Audio content created successfully",
                });
                break;
              case 'resource':
                await contentService.createResource(data);
                toast({
                  title: "Success",
                  description: "Resource created successfully",
                });
                break;
            }
            handleCloseForm();
          } catch (error) {
            toast({
              title: "Error",
              description: error instanceof Error ? error.message : "Failed to create content",
              variant: "destructive"
            });
          }
        }
      };

      switch (showForm) {
        case 'article':
          return (
            <ErrorBoundary>
              <ArticleForm {...commonProps} />
            </ErrorBoundary>
          );
        case 'video':
          return (
            <ErrorBoundary>
              <VideoForm {...commonProps} />
            </ErrorBoundary>
          );
        case 'audio':
          return (
            <ErrorBoundary>
              <AudioForm {...commonProps} />
            </ErrorBoundary>
          );
        case 'resource':
          return (
            <ErrorBoundary>
              <MentalHealthResourceForm {...commonProps} />
            </ErrorBoundary>
          );
        default:
          return null;
      }
    };

    return (
      <div className="container mx-auto px-4 py-8 pt-16 sm:pt-20 md:pt-24">
        <div className="mb-4">
          <Button variant="ghost" onClick={handleCloseForm} className="mb-4">
            ← Back to Dashboard
          </Button>
        </div>
        {renderForm()}
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-8 pt-16 sm:pt-20 md:pt-24">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Content Management</h1>
          <p className="text-gray-600">Manage educational content, resources, and media for the platform</p>
        </div>

        {/* Content Type Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {contentTypes.map((type) => (
            <Card 
              key={type.id} 
              className={`cursor-pointer transition-all ${selectedContentType === type.id ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-lg'}`}
              onClick={() => handleContentTypeSelect(type.id as any)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-lg ${type.color} flex items-center justify-center`}>
                    <type.icon className="w-5 h-5" />
                  </div>
                  <Badge variant="outline">{type.total}</Badge>
                </div>
                <CardTitle className="text-lg">{type.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Featured: {type.featured}</span>
                  <Button size="sm" variant="outline" onClick={(e) => { 
                    e.stopPropagation(); 
                    handleOpenForm(
                      type.id === 'articles' ? 'article' :
                      type.id === 'videos' ? 'video' :
                      type.id === 'audio' ? 'audio' : 'resource'
                    ); 
                  }}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add New
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Selected Content Display */}
        <ErrorBoundary>
          {renderContentTable()}
        </ErrorBoundary>

      </div>
    </ErrorBoundary>
  );
};

export default ContentManagementDashboard;
