#!/usr/bin/env python
"""
Script to create test users for the EduMind Solutions platform
Run with: python manage.py shell < create_test_users.py
"""

from accounts.models import User

def create_test_users():
    """Create test users for different roles"""
    
    # Create regular user
    if not User.objects.filter(email='user@example.com').exists():
        user = User.objects.create_user(
            email='user@example.com',
            username='testuser',
            password='user123',
            first_name='Test',
            last_name='User',
            age=20,
            role='user'
        )
        print(f'Created user: {user.email}')
    else:
        print('User user@example.com already exists')

    # Create guide user
    if not User.objects.filter(email='guide@example.com').exists():
        guide = User.objects.create_user(
            email='guide@example.com',
            username='testguide',
            password='guide123',
            first_name='Test',
            last_name='Guide',
            age=30,
            role='guide',
            professional_title='Licensed Therapist',
            years_experience=5,
            specializations=['anxiety', 'depression']
        )
        print(f'Created guide: {guide.email}')
    else:
        print('Guide guide@example.com already exists')

    # Create admin user
    if not User.objects.filter(email='admin@example.com').exists():
        admin = User.objects.create_user(
            email='admin@example.com',
            username='testadmin',
            password='admin123',
            first_name='Test',
            last_name='Admin',
            age=35,
            role='admin'
        )
        print(f'Created admin: {admin.email}')
    else:
        print('Admin admin@example.com already exists')

    print(f'\nTotal users in database: {User.objects.count()}')
    print('\nTest credentials:')
    print('Regular User: user@example.com / user123')
    print('Guide: guide@example.com / guide123')
    print('Admin: admin@example.com / admin123')

if __name__ == '__main__':
    create_test_users()
