from django.urls import path
from . import views

urlpatterns = [
    # Content Categories
    path('categories/', views.ContentCategoryListView.as_view(), name='content-categories'),
    
    # Articles
    path('articles/', views.ArticleListView.as_view(), name='article-list'),
    path('articles/<slug:slug>/', views.ArticleDetailView.as_view(), name='article-detail'),
    
    # Videos
    path('videos/', views.VideoListView.as_view(), name='video-list'),
    path('videos/<int:pk>/', views.VideoDetailView.as_view(), name='video-detail'),
    
    # Audio Content
    path('audio/', views.AudioContentListView.as_view(), name='audio-list'),
    path('audio/<int:pk>/', views.AudioContentDetailView.as_view(), name='audio-detail'),
    
    # Mental Health Resources
    path('resources/', views.MentalHealthResourceListView.as_view(), name='resource-list'),
    path('resources/<int:pk>/', views.MentalHealthResourceDetailView.as_view(), name='resource-detail'),
    
    # Statistics
    path('stats/', views.content_stats, name='content-stats'),
]
