#!/usr/bin/env python
"""
Script to create sample content for testing
Run with: python manage.py shell < create_sample_content.py
"""

from content.models import ContentCategory, Article, Video, AudioContent, MentalHealthResource
from accounts.models import User
from django.utils import timezone

def create_sample_content():
    """Create sample content for testing"""
    
    # Get or create an admin user for content authoring
    admin_user, created = User.objects.get_or_create(
        email='admin@example.com',
        defaults={
            'username': 'admin',
            'first_name': 'Admin',
            'last_name': 'User',
            'role': 'admin'
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
    
    # Create content categories
    anxiety_category, _ = ContentCategory.objects.get_or_create(
        name='Anxiety Management',
        defaults={
            'description': 'Resources for managing anxiety and stress',
            'icon': 'brain',
            'color': 'blue',
            'order': 1
        }
    )
    
    depression_category, _ = ContentCategory.objects.get_or_create(
        name='Depression Support',
        defaults={
            'description': 'Resources for understanding and managing depression',
            'icon': 'heart',
            'color': 'purple',
            'order': 2
        }
    )
    
    mindfulness_category, _ = ContentCategory.objects.get_or_create(
        name='Mindfulness & Meditation',
        defaults={
            'description': 'Mindfulness practices and guided meditations',
            'icon': 'headphones',
            'color': 'green',
            'order': 3
        }
    )
    
    # Create sample articles
    articles_data = [
        {
            'title': 'Understanding Anxiety: A Beginner\'s Guide',
            'excerpt': 'Learn the basics of anxiety disorders and how they affect daily life.',
            'content': 'Anxiety is a normal human emotion that everyone experiences from time to time...',
            'category': anxiety_category,
            'difficulty_level': 'beginner',
            'is_published': True,
            'is_featured': True,
            'published_at': timezone.now()
        },
        {
            'title': 'Coping Strategies for Depression',
            'excerpt': 'Practical techniques to help manage depressive symptoms.',
            'content': 'Depression affects millions of people worldwide. Here are some evidence-based strategies...',
            'category': depression_category,
            'difficulty_level': 'intermediate',
            'is_published': True,
            'is_featured': False,
            'published_at': timezone.now()
        },
        {
            'title': 'The Science of Mindfulness',
            'excerpt': 'Explore the research behind mindfulness and its mental health benefits.',
            'content': 'Mindfulness has been extensively studied and shown to have numerous benefits...',
            'category': mindfulness_category,
            'difficulty_level': 'advanced',
            'is_published': True,
            'is_featured': True,
            'published_at': timezone.now()
        }
    ]
    
    for article_data in articles_data:
        article, created = Article.objects.get_or_create(
            title=article_data['title'],
            defaults={**article_data, 'author': admin_user}
        )
        if created:
            print(f'Created article: {article.title}')
    
    # Create sample videos
    videos_data = [
        {
            'title': 'Breathing Exercises for Anxiety',
            'description': 'Learn simple breathing techniques to manage anxiety in the moment.',
            'video_url': 'https://www.youtube.com/watch?v=example1',
            'duration_seconds': 300,
            'category': anxiety_category,
            'difficulty_level': 'beginner',
            'is_published': True,
            'is_featured': True,
            'published_at': timezone.now()
        },
        {
            'title': 'Understanding Depression: What You Need to Know',
            'description': 'A comprehensive overview of depression symptoms and treatment options.',
            'video_url': 'https://www.youtube.com/watch?v=example2',
            'duration_seconds': 900,
            'category': depression_category,
            'difficulty_level': 'intermediate',
            'is_published': True,
            'is_featured': False,
            'published_at': timezone.now()
        }
    ]
    
    for video_data in videos_data:
        video, created = Video.objects.get_or_create(
            title=video_data['title'],
            defaults={**video_data, 'author': admin_user}
        )
        if created:
            print(f'Created video: {video.title}')
    
    # Create sample audio content
    audio_data = [
        {
            'title': '5-Minute Anxiety Relief Meditation',
            'description': 'A short guided meditation to help calm anxiety and stress.',
            'audio_type': 'meditation',
            'audio_url': 'https://example.com/audio1.mp3',
            'duration_seconds': 300,
            'category': mindfulness_category,
            'is_published': True,
            'published_at': timezone.now()
        },
        {
            'title': 'Sleep Stories for Better Rest',
            'description': 'Calming stories to help you fall asleep peacefully.',
            'audio_type': 'story',
            'audio_url': 'https://example.com/audio2.mp3',
            'duration_seconds': 1200,
            'category': mindfulness_category,
            'is_published': True,
            'published_at': timezone.now()
        },
        {
            'title': 'Progressive Muscle Relaxation',
            'description': 'Learn to relax your body and mind with this guided exercise.',
            'audio_type': 'exercise',
            'audio_url': 'https://example.com/audio3.mp3',
            'duration_seconds': 600,
            'category': anxiety_category,
            'is_published': True,
            'published_at': timezone.now()
        }
    ]
    
    for audio_item in audio_data:
        audio, created = AudioContent.objects.get_or_create(
            title=audio_item['title'],
            defaults={**audio_item, 'author': admin_user}
        )
        if created:
            print(f'Created audio content: {audio.title}')
    
    # Create sample mental health resources
    resources_data = [
        {
            'name': 'National Suicide Prevention Lifeline',
            'description': '24/7 crisis support for people in suicidal crisis or emotional distress.',
            'resource_type': 'hotline',
            'phone_number': '988',
            'website': 'https://suicidepreventionlifeline.org',
            'is_24_7': True,
            'cost_level': 'free',
            'is_verified': True
        },
        {
            'name': 'Crisis Text Line',
            'description': 'Free, 24/7 support for those in crisis via text message.',
            'resource_type': 'hotline',
            'phone_number': 'Text HOME to 741741',
            'website': 'https://crisistextline.org',
            'is_24_7': True,
            'cost_level': 'free',
            'is_verified': True
        },
        {
            'name': 'Community Mental Health Center',
            'description': 'Comprehensive mental health services for all ages.',
            'resource_type': 'clinic',
            'phone_number': '(555) 123-4567',
            'email': 'info@cmhc.org',
            'website': 'https://cmhc.org',
            'address': '123 Main St',
            'city': 'Anytown',
            'state': 'CA',
            'zip_code': '12345',
            'cost_level': 'moderate',
            'accepts_walk_ins': True,
            'is_verified': True
        }
    ]
    
    for resource_data in resources_data:
        resource, created = MentalHealthResource.objects.get_or_create(
            name=resource_data['name'],
            defaults=resource_data
        )
        if created:
            print(f'Created resource: {resource.name}')
    
    # Print summary
    print(f'\nContent Summary:')
    print(f'Categories: {ContentCategory.objects.count()}')
    print(f'Articles: {Article.objects.count()} (Published: {Article.objects.filter(is_published=True).count()})')
    print(f'Videos: {Video.objects.count()} (Published: {Video.objects.filter(is_published=True).count()})')
    print(f'Audio Content: {AudioContent.objects.count()} (Published: {AudioContent.objects.filter(is_published=True).count()})')
    print(f'Resources: {MentalHealthResource.objects.count()} (Verified: {MentalHealthResource.objects.filter(is_verified=True).count()})')

if __name__ == '__main__':
    create_sample_content()
