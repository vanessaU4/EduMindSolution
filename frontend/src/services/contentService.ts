import apiClient from './apiClient';

// Content types
export interface ContentCategory {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  parent_category?: number | null;
  order: number;
  is_active: boolean;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: number;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  featured_image?: string | null;
  estimated_read_time: number;
  is_published: boolean;
  is_featured: boolean;
  view_count: number;
  like_count: number;
  published_at?: string;
  created_at: string;
  updated_at: string;
  author?: number;
}

export interface ArticleFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: number | null;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  featured_image: File | null;
  estimated_read_time: number;
  is_published: boolean;
  is_featured: boolean;
}

export interface VideoFormData {
  title: string;
  description: string;
  video_url: string;
  thumbnail_image: File | null;
  duration_seconds: number;
  category: number | null;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  is_published: boolean;
  is_featured: boolean;
}

export interface AudioFormData {
  title: string;
  description: string;
  audio_type: 'meditation' | 'podcast' | 'music' | 'exercise' | 'story';
  audio_file: File | null;
  audio_url: string;
  duration_seconds: number;
  category: number | null;
  tags: string[];
  thumbnail_image: File | null;
  is_published: boolean;
}

export interface ResourceFormData {
  name: string;
  description: string;
  resource_type: 'therapist' | 'clinic' | 'hospital' | 'support_group' | 'hotline' | 'online' | 'nonprofit';
  phone_number: string;
  email: string;
  website: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  cost_level: 'free' | 'low' | 'moderate' | 'high' | 'varies';
  is_24_7: boolean;
  accepts_walk_ins: boolean;
}

export interface CategoryFormData {
  name: string;
  description: string;
  icon: string;
  color: string;
  parent_category: number | null;
  order: number;
  is_active: boolean;
}

export interface Video {
  id: number;
  title: string;
  description: string;
  video_url: string;
  thumbnail_image?: string | null;
  duration_seconds: number;
  category: number;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  author: number;
  view_count: number;
  like_count: number;
  is_published: boolean;
  is_featured: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AudioContent {
  id: number;
  title: string;
  description: string;
  audio_type: 'meditation' | 'podcast' | 'music' | 'exercise' | 'story';
  audio_file?: string | null;
  audio_url: string;
  duration_seconds: number;
  category: number;
  tags: string[];
  author: number;
  thumbnail_image?: string | null;
  play_count: number;
  like_count: number;
  is_published: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MentalHealthResource {
  id: number;
  name: string;
  description: string;
  resource_type: 'therapist' | 'clinic' | 'hospital' | 'support_group' | 'hotline' | 'online' | 'nonprofit';
  phone_number: string;
  email: string;
  website: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  latitude?: number;
  longitude?: number;
  services_offered: string[];
  specializations: string[];
  age_groups_served: string[];
  languages: string[];
  hours_of_operation: any;
  is_24_7: boolean;
  accepts_walk_ins: boolean;
  cost_level: 'free' | 'low' | 'moderate' | 'high' | 'varies';
  insurance_accepted: string[];
  is_verified: boolean;
  rating?: number;
  created_at: string;
  updated_at: string;
}

export interface ContentStats {
  articles: {
    total: number;
    featured: number;
  };
  videos: {
    total: number;
    featured: number;
  };
  audio: {
    total: number;
    meditations: number;
  };
  resources: {
    total: number;
    crisis_hotlines: number;
  };
}

// Paginated response interface for Django REST Framework
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Utility function to extract array from paginated or non-paginated response
export function extractArrayFromResponse<T>(response: T[] | PaginatedResponse<T>): T[] {
  return Array.isArray(response) ? response : response.results || [];
}

class ContentService {
  async getContentCategories(): Promise<ContentCategory[] | PaginatedResponse<ContentCategory>> {
    return apiClient.get<ContentCategory[] | PaginatedResponse<ContentCategory>>("/content/categories/");
  }

  async getArticles(): Promise<Article[] | PaginatedResponse<Article>> {
    return apiClient.get<Article[] | PaginatedResponse<Article>>("/content/articles/");
  }

  async getVideos(): Promise<Video[] | PaginatedResponse<Video>> {
    return apiClient.get<Video[] | PaginatedResponse<Video>>("/content/videos/");
  }

  async getAudioContent(): Promise<AudioContent[] | PaginatedResponse<AudioContent>> {
    return apiClient.get<AudioContent[] | PaginatedResponse<AudioContent>>("/content/audio/");
  }

  async getResources(): Promise<MentalHealthResource[] | PaginatedResponse<MentalHealthResource>> {
    return apiClient.get<MentalHealthResource[] | PaginatedResponse<MentalHealthResource>>("/content/resources/");
  }

  async getContentStats(): Promise<ContentStats> {
    return apiClient.get<ContentStats>("/content/stats/");
  }

  async createArticle(articleData: ArticleFormData): Promise<Article> {
    const formData = new FormData();
    
    // Add text fields
    formData.append('title', articleData.title);
    formData.append('slug', articleData.slug);
    formData.append('excerpt', articleData.excerpt);
    formData.append('content', articleData.content);
    formData.append('category', articleData.category?.toString() || '');
    formData.append('tags', JSON.stringify(articleData.tags));
    formData.append('difficulty_level', articleData.difficulty_level);
    formData.append('estimated_read_time', articleData.estimated_read_time.toString());
    formData.append('is_published', articleData.is_published.toString());
    formData.append('is_featured', articleData.is_featured.toString());
    
    // Add file if present
    if (articleData.featured_image) {
      formData.append('featured_image', articleData.featured_image);
    }

    return apiClient.post<Article>("/content/articles/", formData);
  }

  async updateArticle(id: number, articleData: ArticleFormData): Promise<Article> {
    const formData = new FormData();
    
    // Add text fields
    formData.append('title', articleData.title);
    formData.append('slug', articleData.slug);
    formData.append('excerpt', articleData.excerpt);
    formData.append('content', articleData.content);
    formData.append('category', articleData.category?.toString() || '');
    formData.append('tags', JSON.stringify(articleData.tags));
    formData.append('difficulty_level', articleData.difficulty_level);
    formData.append('estimated_read_time', articleData.estimated_read_time.toString());
    formData.append('is_published', articleData.is_published.toString());
    formData.append('is_featured', articleData.is_featured.toString());
    
    // Add file if present
    if (articleData.featured_image) {
      formData.append('featured_image', articleData.featured_image);
    }

    return apiClient.put<Article>(`/content/articles/${id}/`, formData);
  }

  async getArticle(id: number): Promise<Article> {
    return apiClient.get<Article>(`/content/articles/${id}/`);
  }

  async deleteArticle(id: number): Promise<void> {
    return apiClient.delete<void>(`/content/articles/${id}/`);
  }

  async createVideo(videoData: VideoFormData): Promise<Video> {
    const formData = new FormData();
    
    // Add text fields
    formData.append('title', videoData.title);
    formData.append('description', videoData.description);
    formData.append('video_url', videoData.video_url);
    formData.append('duration_seconds', videoData.duration_seconds.toString());
    formData.append('category', videoData.category?.toString() || '');
    formData.append('tags', JSON.stringify(videoData.tags));
    formData.append('difficulty_level', videoData.difficulty_level);
    formData.append('is_published', videoData.is_published.toString());
    formData.append('is_featured', videoData.is_featured.toString());
    
    // Add file if present
    if (videoData.thumbnail_image) {
      formData.append('thumbnail_image', videoData.thumbnail_image);
    }

    return apiClient.post<Video>("/content/videos/", formData);
  }

  async createAudioContent(audioData: AudioFormData): Promise<AudioContent> {
    const formData = new FormData();
    
    // Add text fields
    formData.append('title', audioData.title);
    formData.append('description', audioData.description);
    formData.append('audio_type', audioData.audio_type);
    formData.append('audio_url', audioData.audio_url);
    formData.append('duration_seconds', audioData.duration_seconds.toString());
    formData.append('category', audioData.category?.toString() || '');
    formData.append('tags', JSON.stringify(audioData.tags));
    formData.append('is_published', audioData.is_published.toString());
    
    // Add files if present
    if (audioData.audio_file) {
      formData.append('audio_file', audioData.audio_file);
    }
    if (audioData.thumbnail_image) {
      formData.append('thumbnail_image', audioData.thumbnail_image);
    }

    return apiClient.post<AudioContent>("/content/audio/", formData);
  }

  async createResource(resourceData: ResourceFormData): Promise<MentalHealthResource> {
    const data = {
      name: resourceData.name,
      description: resourceData.description,
      resource_type: resourceData.resource_type,
      phone_number: resourceData.phone_number,
      email: resourceData.email,
      website: resourceData.website,
      address: resourceData.address,
      city: resourceData.city,
      state: resourceData.state,
      zip_code: resourceData.zip_code,
      cost_level: resourceData.cost_level,
      is_24_7: resourceData.is_24_7,
      accepts_walk_ins: resourceData.accepts_walk_ins,
      is_verified: false // Will need admin approval
    };

    return apiClient.post<MentalHealthResource>("/content/resources/", data);
  }

  async createCategory(categoryData: CategoryFormData): Promise<ContentCategory> {
    const data = {
      name: categoryData.name,
      description: categoryData.description,
      icon: categoryData.icon,
      color: categoryData.color,
      parent_category: categoryData.parent_category,
      order: categoryData.order,
      is_active: categoryData.is_active
    };

    return apiClient.post<ContentCategory>("/content/categories/", data);
  }
}

export const contentService = new ContentService();
export default contentService;
