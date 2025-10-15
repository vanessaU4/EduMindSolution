import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/app/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  MessageSquare, Users, Heart, TrendingUp, 
  Plus, Search, Clock, Eye, ThumbsUp, 
  Shield, Pin, Lock, Flame, HelpCircle
} from 'lucide-react';
import { communityService } from '@/services/communityService';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface ForumPost {
  id: number;
  title: string;
  content: string;
  author: {
    id: number;
    name: string;
    avatar?: string;
    isAnonymous: boolean;
  };
  category: string;
  replies: number;
  views: number;
  likes: number;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: string;
  lastActivity: string;
  tags: string[];
}

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  postCount: number;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Icon mapping function
const getIconComponent = (iconName: string): React.ComponentType<{ className?: string }> => {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    'MessageSquare': MessageSquare,
    'Users': Users,
    'Heart': Heart,
    'TrendingUp': TrendingUp,
    'Shield': Shield,
    'HelpCircle': HelpCircle,
  };
  return iconMap[iconName] || MessageSquare;
};

const CommunityForums: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: '',
    isAnonymous: false
  });

  useEffect(() => {
    loadForumData();
  }, []);

  const loadForumData = async () => {
    try {
      setLoading(true);
      // Use real API endpoints
      const [categoriesData, postsData] = await Promise.all([
        communityService.getForumCategories(),
        communityService.getForumPosts()
      ]);
      
      // Transform categories to match our interface
      const transformedCategories = Array.isArray(categoriesData) 
        ? categoriesData.map(cat => ({
            id: cat.id.toString(),
            name: cat.name,
            description: cat.description,
            postCount: cat.post_count || 0,
            color: cat.color || '#3B82F6',
            icon: getIconComponent(cat.icon || 'MessageSquare')
          }))
        : [];
      
      setCategories(transformedCategories);
      
      // Transform posts to match our interface
      const transformedPosts = Array.isArray(postsData) 
        ? postsData.map(post => ({
            id: post.id,
            title: post.title,
            content: post.content,
            author: {
              id: post.author,
              name: post.author_display_name,
              isAnonymous: post.is_anonymous
            },
            category: post.category?.toString() || '1',
            replies: post.comment_count || 0,
            views: post.view_count || 0,
            likes: post.like_count || 0,
            isPinned: post.is_pinned || false,
            isLocked: post.is_locked || false,
            createdAt: post.created_at,
            lastActivity: post.last_activity || post.updated_at,
            tags: []
          }))
        : [];
      
      setPosts(transformedPosts);
      
      toast({
        title: 'Community Forums Loaded',
        description: `${transformedCategories.length} categories and ${transformedPosts.length} posts loaded`,
        variant: 'default',
      });
      
    } catch (error) {
      console.error('Failed to load forum data:', error);
      setCategories([]);
      setPosts([]);
      toast({
        title: 'Error',
        description: 'Failed to load forum data. Please check your connection.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreatePost = async () => {
    // Validation
    if (!newPost.title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a title for your post',
        variant: 'destructive',
      });
      return;
    }
    
    if (!newPost.content.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter content for your post',
        variant: 'destructive',
      });
      return;
    }
    
    if (!newPost.category) {
      toast({
        title: 'Validation Error',
        description: 'Please select a category for your post',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Create post via API
      const postData = {
        title: newPost.title.trim(),
        content: newPost.content.trim(),
        category: parseInt(newPost.category),
        is_anonymous: newPost.isAnonymous,
        author_mood: '' // Could be added later
      };

      const createdPost = await communityService.createForumPost(postData);
      
      // Transform the created post to match our interface
      const transformedPost: ForumPost = {
        id: createdPost.id,
        title: createdPost.title,
        content: createdPost.content,
        author: {
          id: createdPost.author,
          name: createdPost.author_display_name,
          isAnonymous: createdPost.is_anonymous
        },
        category: createdPost.category.toString(),
        replies: createdPost.comment_count || 0,
        views: createdPost.view_count || 0,
        likes: createdPost.like_count || 0,
        isPinned: createdPost.is_pinned || false,
        isLocked: createdPost.is_locked || false,
        createdAt: createdPost.created_at,
        lastActivity: createdPost.last_activity || createdPost.updated_at,
        tags: []
      };

      // Add to local state
      setPosts([transformedPost, ...posts]);
      
      // Update category post count
      setCategories(prev => prev.map(cat => 
        cat.id === newPost.category 
          ? { ...cat, postCount: cat.postCount + 1 }
          : cat
      ));
      
      // Reset form
      setNewPost({ title: '', content: '', category: '', isAnonymous: false });
      setIsCreatePostOpen(false);
      
      toast({
        title: 'Success',
        description: 'Your post has been created successfully!',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleLikePost = async (postId: number) => {
    try {
      const response = await communityService.likeForumPost(postId);
      
      // Update local state based on API response
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, likes: response.liked ? post.likes + 1 : post.likes - 1 }
          : post
      ));
      
      toast({
        title: response.liked ? 'Post Liked' : 'Post Unliked',
        description: response.message,
        variant: 'default',
      });
    } catch (error) {
      console.error('Error liking post:', error);
      toast({
        title: 'Error',
        description: 'Failed to like post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Role-based moderation functions
  const handlePinPost = async (postId: number) => {
    if (authUser?.role !== 'guide' && authUser?.role !== 'admin') return;
    
    try {
      // Update local state optimistically
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, isPinned: true }
          : post
      ));
      
      toast({
        title: 'Post Pinned',
        description: 'Post has been pinned to the top',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error pinning post:', error);
      toast({
        title: 'Error',
        description: 'Failed to pin post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleLockPost = async (postId: number) => {
    if (authUser?.role !== 'guide' && authUser?.role !== 'admin') return;
    
    try {
      // Update local state optimistically
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, isLocked: true }
          : post
      ));
      
      toast({
        title: 'Post Locked',
        description: 'Post has been locked from further replies',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error locking post:', error);
      toast({
        title: 'Error',
        description: 'Failed to lock post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (authUser?.role !== 'admin') return;
    
    try {
      // Remove from local state
      setPosts(posts.filter(post => post.id !== postId));
      
      toast({
        title: 'Post Deleted',
        description: 'Post has been permanently deleted',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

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
        <div className="mb-8 mt-4 sm:mt-6 md:mt-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Community Forums</h1>
          <p className="text-gray-600 text-sm sm:text-base">Connect with others, share experiences, and find support</p>
        </div>

        {/* Community Guidelines */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Community Guidelines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-700">
              <div>• Be respectful and supportive</div>
              <div>• No medical advice or diagnosis</div>
              <div>• Maintain privacy and confidentiality</div>
            </div>
          </CardContent>
        </Card>

        {/* Debug Info - Remove this in production */}
        {process.env.NODE_ENV === 'development' && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800 text-sm">Debug Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-yellow-700">
                <p><strong>Categories loaded:</strong> {categories.length}</p>
                <p><strong>Posts loaded:</strong> {posts.length}</p>
                <p><strong>Categories:</strong> {categories.map(c => c.name).join(', ')}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Categories Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {categories.map((category) => (
            <Card 
              key={category.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedCategory === category.id ? 'ring-2 ring-healthcare-primary' : ''
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <CardContent className="p-4 text-center">
                <category.icon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                <h3 className="font-semibold text-sm mb-1">{category.name}</h3>
                <Badge className={category.color} variant="secondary">
                  {category.postCount} posts
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search and Create */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search discussions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button className="bg-healthcare-primary hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Post</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-2">Title</Label>
                  <Input
                    value={newPost.title}
                    onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                    placeholder="What's on your mind?"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={newPost.category}
                    onValueChange={(value) => setNewPost({...newPost, category: value})}
                  >
                    <SelectTrigger className={`w-full ${!newPost.category ? 'border-red-300' : ''}`}>
                      <SelectValue placeholder="Choose a category for your post" />
                    </SelectTrigger>
                    <SelectContent className="max-h-80">
                      {categories.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          <HelpCircle className="w-8 h-8 mx-auto mb-2" />
                          <p>No categories available</p>
                        </div>
                      ) : (
                        <>
                          {/* Popular categories first */}
                          {categories
                            .filter(cat => cat.postCount > 0)
                            .sort((a, b) => b.postCount - a.postCount)
                            .slice(0, 3)
                            .map(cat => (
                              <SelectItem key={`popular-${cat.id}`} value={cat.id}>
                                <div className="flex items-center gap-3 py-1">
                                  <cat.icon className="w-4 h-4 text-blue-600" />
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{cat.name}</span>
                                      <Badge variant="default" className="text-xs bg-blue-100 text-blue-700">
                                        Popular
                                      </Badge>
                                    </div>
                                    <span className="text-xs text-gray-500">{cat.description}</span>
                                  </div>
                                  <Badge variant="secondary" className="ml-auto text-xs">
                                    {cat.postCount} posts
                                  </Badge>
                                </div>
                              </SelectItem>
                            ))}
                          
                          {/* Separator if we have popular categories */}
                          {categories.some(cat => cat.postCount > 0) && (
                            <div className="border-t my-2" />
                          )}
                          
                          {/* All categories */}
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>
                              <div className="flex items-center gap-3 py-1">
                                <cat.icon className="w-4 h-4 text-gray-600" />
                                <div className="flex flex-col">
                                  <span className="font-medium">{cat.name}</span>
                                  <span className="text-xs text-gray-500">{cat.description}</span>
                                </div>
                                <Badge variant="secondary" className="ml-auto text-xs">
                                  {cat.postCount} posts
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  {!newPost.category && (
                    <p className="text-sm text-red-500 mt-1">Please select a category for your post</p>
                  )}
                </div>
                <div>
                  <Label className="block text-sm font-medium mb-2">Content</Label>
                  <Textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                    placeholder="Share your thoughts..."
                    rows={6}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="anonymous"
                    checked={newPost.isAnonymous}
                    onCheckedChange={(checked) => setNewPost({...newPost, isAnonymous: !!checked})}
                  />
                  <Label htmlFor="anonymous" className="text-sm font-medium">
                    Post anonymously
                  </Label>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsCreatePostOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreatePost}>
                    Create Post
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter Tabs */}
        <Tabs defaultValue="all" className="mb-6">
          <TabsList>
            <TabsTrigger value="all" onClick={() => setSelectedCategory('all')}>All Posts</TabsTrigger>
            <TabsTrigger value="trending">
              <Flame className="w-4 h-4 mr-1" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="pinned">
              <Pin className="w-4 h-4 mr-1" />
              Pinned
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Posts List */}
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Avatar>
                    <AvatarImage src={post.author.avatar} />
                    <AvatarFallback>
                      {post.author.isAnonymous ? '?' : post.author.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {post.isPinned && <Pin className="w-4 h-4 text-blue-600" />}
                      {post.isLocked && <Lock className="w-4 h-4 text-gray-600" />}
                      <h3 className="font-semibold text-lg text-gray-900 hover:text-blue-600 cursor-pointer">
                        {post.title}
                      </h3>
                    </div>
                    <p className="text-gray-700 mb-3 line-clamp-2">{post.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>by {post.author.name}</span>
                        <span>•</span>
                        <span>{getTimeAgo(post.createdAt)}</span>
                        <span>•</span>
                        <Badge variant="outline" className="text-xs">
                          {categories.find(c => c.id === post.category)?.name}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.replies}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{post.views}</span>
                        </div>
                        <button
                          onClick={() => handleLikePost(post.id)}
                          className="flex items-center space-x-1 hover:text-red-600 transition-colors"
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{post.likes}</span>
                        </button>
                        
                        {/* Role-based moderation actions */}
                        {(authUser?.role === 'guide' || authUser?.role === 'admin') && (
                          <div className="flex items-center space-x-2 ml-4">
                            {!post.isPinned && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePinPost(post.id)}
                                className="text-xs"
                              >
                                <Pin className="w-3 h-3 mr-1" />
                                Pin
                              </Button>
                            )}
                            {!post.isLocked && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleLockPost(post.id)}
                                className="text-xs"
                              >
                                <Lock className="w-3 h-3 mr-1" />
                                Lock
                              </Button>
                            )}
                            {authUser?.role === 'admin' && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeletePost(post.id)}
                                className="text-xs"
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No posts found</h3>
            <p className="text-gray-600">Be the first to start a discussion!</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CommunityForums;
