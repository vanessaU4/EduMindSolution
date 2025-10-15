from django.db import models
from django.contrib.auth import get_user_model
from django.utils.text import slugify
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class ContentCategory(models.Model):
    """Categories for organizing content"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True, help_text="Lucide icon name")
    color = models.CharField(max_length=20, blank=True, help_text="CSS color class")
    parent_category = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Content Categories"
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Article(models.Model):
    """Educational articles about mental health"""
    DIFFICULTY_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    excerpt = models.TextField(max_length=300, help_text="Brief summary")
    content = models.TextField()
    category = models.ForeignKey(ContentCategory, on_delete=models.CASCADE)
    tags = models.JSONField(default=list, blank=True)
    difficulty_level = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='beginner')
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    featured_image = models.ImageField(upload_to='articles/', blank=True, null=True)
    estimated_read_time = models.PositiveIntegerField(default=5, help_text="Minutes")
    view_count = models.PositiveIntegerField(default=0)
    like_count = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Video(models.Model):
    """Video content for mental health education"""
    DIFFICULTY_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    video_url = models.URLField(help_text="YouTube, Vimeo, or direct video URL")
    thumbnail_image = models.ImageField(upload_to='video_thumbnails/', blank=True, null=True)
    duration_seconds = models.PositiveIntegerField(help_text="Video duration in seconds")
    category = models.ForeignKey(ContentCategory, on_delete=models.CASCADE)
    tags = models.JSONField(default=list, blank=True)
    difficulty_level = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='beginner')
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    view_count = models.PositiveIntegerField(default=0)
    like_count = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def __str__(self):
        return self.title


class AudioContent(models.Model):
    """Audio content like guided meditations, podcasts"""
    AUDIO_TYPE_CHOICES = [
        ('meditation', 'Guided Meditation'),
        ('podcast', 'Podcast Episode'),
        ('music', 'Therapeutic Music'),
        ('exercise', 'Breathing Exercise'),
        ('story', 'Calming Story'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    audio_type = models.CharField(max_length=20, choices=AUDIO_TYPE_CHOICES)
    audio_file = models.FileField(upload_to='audio/', blank=True, null=True)
    audio_url = models.URLField(blank=True, help_text="External audio URL")
    duration_seconds = models.PositiveIntegerField(help_text="Audio duration in seconds")
    category = models.ForeignKey(ContentCategory, on_delete=models.CASCADE)
    tags = models.JSONField(default=list, blank=True)
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    thumbnail_image = models.ImageField(upload_to='audio_thumbnails/', blank=True, null=True)
    play_count = models.PositiveIntegerField(default=0)
    like_count = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def __str__(self):
        return self.title


class MentalHealthResource(models.Model):
    """Directory of mental health resources and services"""
    RESOURCE_TYPE_CHOICES = [
        ('therapist', 'Individual Therapist'),
        ('clinic', 'Mental Health Clinic'),
        ('hospital', 'Hospital/Emergency'),
        ('support_group', 'Support Group'),
        ('hotline', 'Crisis Hotline'),
        ('online', 'Online Service'),
        ('nonprofit', 'Non-profit Organization'),
    ]

    COST_LEVEL_CHOICES = [
        ('free', 'Free'),
        ('low', 'Low Cost'),
        ('moderate', 'Moderate Cost'),
        ('high', 'High Cost'),
        ('varies', 'Cost Varies'),
    ]

    name = models.CharField(max_length=200)
    description = models.TextField()
    resource_type = models.CharField(max_length=20, choices=RESOURCE_TYPE_CHOICES)
    phone_number = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    website = models.URLField(blank=True)
    address = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=50, blank=True)
    zip_code = models.CharField(max_length=10, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    services_offered = models.JSONField(default=list, blank=True)
    specializations = models.JSONField(default=list, blank=True)
    age_groups_served = models.JSONField(default=list, blank=True)
    languages = models.JSONField(default=list, blank=True)
    hours_of_operation = models.JSONField(default=dict, blank=True)
    is_24_7 = models.BooleanField(default=False)
    accepts_walk_ins = models.BooleanField(default=False)
    cost_level = models.CharField(max_length=20, choices=COST_LEVEL_CHOICES, default='varies')
    insurance_accepted = models.JSONField(default=list, blank=True)
    is_verified = models.BooleanField(default=False)
    rating = models.DecimalField(
        max_digits=3, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name
