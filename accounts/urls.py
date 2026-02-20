from django.urls import path
from . import views

urlpatterns = [
    # Pages
    path('login/', views.login, name='login'),
    path('register/', views.register, name='register'),
    path('confirm-signup/', views.confirmSignup, name='confirmSignup'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('forgotPassword/', views.forgotPassword, name='forgotPassword'),
]