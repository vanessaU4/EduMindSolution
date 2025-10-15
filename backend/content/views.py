from rest_framework import generics, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import ContentCategory, Article, Video, AudioContent, MentalHealthResource
from .serializers import (
    ContentCategorySerializer, ArticleSerializer, VideoSerializer,
    AudioContentSerializer, MentalHealthResourceSerializer
)


class ContentCategoryListView(generics.ListCreateAPIView):
    """List and create content categories"""
    queryset = ContentCategory.objects.filter(is_active=True)
    serializer_class = ContentCategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated(), permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]


class ArticleListView(generics.ListCreateAPIView):
    """List and create articles"""
    queryset = Article.objects.filter(is_published=True)
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'excerpt', 'content', 'tags']
    ordering_fields = ['published_at', 'view_count', 'like_count']
    ordering = ['-published_at']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class ArticleDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, delete articles"""
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    lookup_field = 'slug'

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_object(self):
        obj = super().get_object()
        # Increment view count for GET requests
        if self.request.method == 'GET':
            obj.view_count += 1
            obj.save(update_fields=['view_count'])
        return obj


class VideoListView(generics.ListCreateAPIView):
    """List and create videos"""
    queryset = Video.objects.filter(is_published=True)
    serializer_class = VideoSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'tags']
    ordering_fields = ['published_at', 'view_count', 'like_count']
    ordering = ['-published_at']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class VideoDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, delete videos"""
    queryset = Video.objects.all()
    serializer_class = VideoSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_object(self):
        obj = super().get_object()
        # Increment view count for GET requests
        if self.request.method == 'GET':
            obj.view_count += 1
            obj.save(update_fields=['view_count'])
        return obj


class AudioContentListView(generics.ListCreateAPIView):
    """List and create audio content"""
    queryset = AudioContent.objects.filter(is_published=True)
    serializer_class = AudioContentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'tags']
    ordering_fields = ['published_at', 'play_count', 'like_count']
    ordering = ['-published_at']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class AudioContentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, delete audio content"""
    queryset = AudioContent.objects.all()
    serializer_class = AudioContentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_object(self):
        obj = super().get_object()
        # Increment play count for GET requests
        if self.request.method == 'GET':
            obj.play_count += 1
            obj.save(update_fields=['play_count'])
        return obj


class MentalHealthResourceListView(generics.ListCreateAPIView):
    """List and create mental health resources"""
    queryset = MentalHealthResource.objects.filter(is_verified=True)
    serializer_class = MentalHealthResourceSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'city', 'state', 'services_offered', 'specializations']
    ordering_fields = ['name', 'rating', 'created_at']
    ordering = ['name']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated(), permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class MentalHealthResourceDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, delete mental health resources"""
    queryset = MentalHealthResource.objects.all()
    serializer_class = MentalHealthResourceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), permissions.IsAdminUser()]


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def content_stats(request):
    """Get content statistics"""
    return Response({
        'articles': {
            'total': Article.objects.filter(is_published=True).count(),
            'featured': Article.objects.filter(is_published=True, is_featured=True).count(),
        },
        'videos': {
            'total': Video.objects.filter(is_published=True).count(),
            'featured': Video.objects.filter(is_published=True, is_featured=True).count(),
        },
        'audio': {
            'total': AudioContent.objects.filter(is_published=True).count(),
            'meditations': AudioContent.objects.filter(is_published=True, audio_type='meditation').count(),
        },
        'resources': {
            'total': MentalHealthResource.objects.filter(is_verified=True).count(),
            'crisis_hotlines': MentalHealthResource.objects.filter(
                is_verified=True, resource_type='hotline'
            ).count(),
        }
    })
