from django.shortcuts import render, redirect
from django.http import HttpResponse
from django.template import loader
from .forms import (
    LoginForm,
    RegistrationForm,
    ConfirmSignupForm,
    ForgotPasswordForm
)

# Create your views here.


def login(request):
    form = LoginForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        # Authenticate user
        pass
    return render(request, 'login.html', {'form': form})

def register(request):
    form = RegistrationForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        # Create user 
        return redirect('confirm_signup')
    return render(request, 'register.html', {'form': form})

def confirmSignup(request):
    form = ConfirmSignupForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        # Validate code
        return redirect('dashboard')
    return render(request, 'confirmSignup.html', {'form': form})

def dashboard(request):
    return render(request, 'dashboard.html')

def forgotPassword(request):
    form = ForgotPasswordForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        # Send reset link
        pass
    return render(request, 'forgotPassword.html', {'form': form})

