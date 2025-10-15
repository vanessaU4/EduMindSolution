import { apiClient } from './apiClient';
import { PaginatedResponse, extractArrayFromResponse } from './contentService';

export interface ForumCategory {
  id: number;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  is_active: boolean;
  order: number;
  created_at: string;
}

export interface ForumPost {
  id: number;
  title: string;
  content: string;
  author: number;
  author_display_name: string;
  category: number;
  is_anonymous: boolean;
  is_pinned: boolean;
  is_locked: boolean;
  is_approved: boolean;
  view_count: number;
  like_count: number;
  author_mood?: string;
  created_at: string;
  updated_at: string;
  last_activity: string;
  comment_count?: number;
}

export interface ForumComment {
  id: number;
  post: number;
  author: number;
  author_display_name: string;
  content: string;
  parent_comment?: number;
  is_anonymous: boolean;
  is_approved: boolean;
  like_count: number;
  created_at: string;
  updated_at: string;
  replies?: ForumComment[];
}

export interface ChatRoom {
  id: number;
  name: string;
  description: string;
  topic?: string;
  max_participants: number;
  is_active: boolean;
  is_moderated: boolean;
  created_at: string;
  active_users?: number;
}

export interface ChatMessage {
  id: number;
  room: number;
  author: number;
  author_display_name: string;
  content: string;
  is_anonymous: boolean;
  is_system_message: boolean;
  created_at: string;
}

export interface PeerSupportMatch {
  id: number;
  requester: number;
  supporter?: number;
  preferred_topics: string[];
  preferred_age_range?: string;
  preferred_gender?: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  matched_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface CreatePostData {
  title: string;
  content: string;
  category: number | null;
  is_anonymous?: boolean;
  is_pinned?: boolean;
  is_locked?: boolean;
  is_approved?: boolean;
  author_mood?: string;
}

export interface CreateCommentData {
  post: number;
  content: string;
  parent_comment?: number;
  is_anonymous?: boolean;
}

class CommunityService {
  // Forum Categories
  async getForumCategories(): Promise<ForumCategory[]> {
    try {
      const response = await apiClient.get<ForumCategory[] | PaginatedResponse<ForumCategory>>('/community/categories/');
      return extractArrayFromResponse(response);
    } catch (error) {
      console.error('Failed to fetch forum categories:', error);
      return [];
    }
  }

  async createForumCategory(data: Partial<ForumCategory>): Promise<ForumCategory> {
    return apiClient.post<ForumCategory>('/community/admin/categories/', data);
  }

  async updateForumCategory(id: number, data: Partial<ForumCategory>): Promise<ForumCategory> {
    return apiClient.patch<ForumCategory>(`/community/admin/categories/${id}/`, data);
  }

  async deleteForumCategory(id: number): Promise<void> {
    return apiClient.delete<void>(`/community/admin/categories/${id}/`);
  }

  async activateForumCategory(id: number): Promise<ForumCategory> {
    return apiClient.patch<ForumCategory>(`/community/admin/categories/${id}/`, { is_active: true });
  }

  async deactivateForumCategory(id: number): Promise<ForumCategory> {
    return apiClient.patch<ForumCategory>(`/community/admin/categories/${id}/`, { is_active: false });
  }

  // Forum Posts
  async getForumPosts(categoryId?: number): Promise<ForumPost[]> {
    try {
      const endpoint = categoryId 
        ? `/community/posts/?category=${categoryId}` 
        : '/community/posts/';
      const response = await apiClient.get<ForumPost[] | PaginatedResponse<ForumPost>>(endpoint);
      return extractArrayFromResponse(response);
    } catch (error) {
      console.error('Failed to fetch forum posts:', error);
      return [];
    }
  }

  async getForumPost(id: number): Promise<ForumPost> {
    return apiClient.get<ForumPost>(`/community/posts/${id}/`);
  }

  async createForumPost(data: CreatePostData): Promise<ForumPost> {
    return apiClient.post<ForumPost>('/community/posts/', data);
  }

  async updateForumPost(id: number, data: Partial<CreatePostData>): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, data);
  }

  async deleteForumPost(id: number): Promise<void> {
    return apiClient.delete<void>(`/community/admin/posts/${id}/`);
  }

  async likeForumPost(id: number): Promise<{liked: boolean, message: string}> {
    return apiClient.post<{liked: boolean, message: string}>(`/community/posts/${id}/like/`);
  }

  async pinForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_pinned: true });
  }

  async unpinForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_pinned: false });
  }

  async lockForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_locked: true });
  }

  async unlockForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_locked: false });
  }

  async approveForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_approved: true });
  }

  async unapproveForumPost(id: number): Promise<ForumPost> {
    return apiClient.patch<ForumPost>(`/community/admin/posts/${id}/`, { is_approved: false });
  }

  // Forum Comments
  async getPostComments(postId: number): Promise<ForumComment[]> {
    return apiClient.get<ForumComment[]>(`/community/posts/${postId}/comments/`);
  }

  async createComment(data: CreateCommentData): Promise<ForumComment> {
    return apiClient.post<ForumComment>('/community/comments/', data);
  }

  async updateComment(id: number, data: Partial<CreateCommentData>): Promise<ForumComment> {
    return apiClient.patch<ForumComment>(`/community/comments/${id}/`, data);
  }

  async deleteComment(id: number): Promise<void> {
    return apiClient.delete<void>(`/community/comments/${id}/`);
  }

  async likeComment(id: number): Promise<void> {
    return apiClient.post<void>(`/community/comments/${id}/like/`);
  }

  // Chat Rooms
  async getChatRooms(): Promise<ChatRoom[]> {
    try {
      return await apiClient.get<ChatRoom[]>('/community/chatrooms/');
    } catch (error) {
      console.error('Failed to fetch chat rooms:', error);
      return [];
    }
  }

  async getChatRoom(id: number): Promise<ChatRoom> {
    return apiClient.get<ChatRoom>(`/community/chatrooms/${id}/`);
  }

  async createChatRoom(data: Partial<ChatRoom>): Promise<ChatRoom> {
    return apiClient.post<ChatRoom>('/community/chatrooms/', data);
  }

  async getChatMessages(roomId: number): Promise<ChatMessage[]> {
    return apiClient.get<ChatMessage[]>(`/community/chatrooms/${roomId}/messages/`);
  }

  async sendChatMessage(roomId: number, content: string, isAnonymous: boolean = true): Promise<ChatMessage> {
    return apiClient.post<ChatMessage>(`/community/chatrooms/${roomId}/messages/`, {
      content,
      is_anonymous: isAnonymous,
    });
  }

  // Peer Support
  async getPeerSupportMatches(): Promise<PeerSupportMatch[]> {
    try {
      return await apiClient.get<PeerSupportMatch[]>('/community/peer-support/');
    } catch (error) {
      console.error('Failed to fetch peer support matches:', error);
      return [];
    }
  }

  async createPeerSupportRequest(data: Partial<PeerSupportMatch>): Promise<PeerSupportMatch> {
    return apiClient.post<PeerSupportMatch>('/community/peer-support/', data);
  }

  async updatePeerSupportMatch(id: number, data: Partial<PeerSupportMatch>): Promise<PeerSupportMatch> {
    return apiClient.patch<PeerSupportMatch>(`/community/peer-support/${id}/`, data);
  }
}

export const communityService = new CommunityService();
export default communityService;
