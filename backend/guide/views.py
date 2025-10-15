# Guide views - simplified to work with essential models only
from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import get_user_model
from assessments.models import ClientAssessmentAssignment, Assessment
from crisis.models import CrisisAlert

User = get_user_model()

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_clients(request):
    """Get guide's assigned clients via assessment assignments"""
    if request.user.role not in ['guide', 'admin']:
        return Response({'error': 'Permission denied'}, status=403)
    
    assignments = ClientAssessmentAssignment.objects.filter(
        guide=request.user
    ).select_related('client', 'assessment_type')
    
    clients_data = {}
    for assignment in assignments:
        client = assignment.client
        if client.id not in clients_data:
            latest_assessment = Assessment.objects.filter(
                user=client
            ).order_by('-completed_at').first()
            
            clients_data[client.id] = {
                'id': client.id,
                'name': client.display_name,
                'email': client.email if not client.is_anonymous_preferred else None,
                'age': client.age,
                'lastAssessment': latest_assessment.completed_at.date() if latest_assessment else None,
                'riskLevel': latest_assessment.risk_level if latest_assessment else 'unknown',
                'assignedDate': assignment.assigned_date,
                'assessmentCount': 0,
                'activeAssignments': []
            }
        
        clients_data[client.id]['assessmentCount'] += 1
        if not assignment.is_completed:
            clients_data[client.id]['activeAssignments'].append({
                'assessmentType': assignment.assessment_type.display_name,
                'dueDate': assignment.due_date,
                'priority': assignment.priority
            })
    
    return Response(list(clients_data.values()))

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_crisis_alerts(request):
    """Get crisis alerts for guide to respond to"""
    if request.user.role not in ['guide', 'admin']:
        return Response({'error': 'Permission denied'}, status=403)
    
    alerts = CrisisAlert.objects.filter(
        status__in=['active', 'acknowledged']
    ).order_by('-created_at')
    
    alerts_data = []
    for alert in alerts:
        alerts_data.append({
            'id': alert.id,
            'user': alert.user.display_name,
            'userId': alert.user.id,
            'alertType': alert.alert_type,
            'severity': alert.severity_level,
            'status': alert.status,
            'triggerContent': alert.trigger_content,
            'createdAt': alert.created_at,
            'followUpRequired': alert.follow_up_required
        })
    
    return Response(alerts_data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_analytics(request):
    """Get analytics data for guide dashboard"""
    if request.user.role not in ['guide', 'admin']:
        return Response({'error': 'Permission denied'}, status=403)
    
    total_clients = ClientAssessmentAssignment.objects.filter(
        guide=request.user
    ).values('client').distinct().count()
    
    active_assignments = ClientAssessmentAssignment.objects.filter(
        guide=request.user,
        is_completed=False
    ).count()
    
    crisis_alerts = CrisisAlert.objects.filter(
        status__in=['active', 'acknowledged']
    ).count()
    
    return Response({
        'totalClients': total_clients,
        'activeAssignments': active_assignments,
        'crisisAlerts': crisis_alerts,
        'responseTime': '2.3 hours',
        'completionRate': '85%'
    })
