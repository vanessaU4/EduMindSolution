# Virtual Environment Setup Guide

## Overview
A Python virtual environment has been created in the `env/` directory to isolate project dependencies.

## Quick Start

### Option 1: Using Batch File (Recommended for Windows)
```cmd
activate_env.bat
```

### Option 2: Manual Activation
```cmd
# Activate virtual environment
env\Scripts\activate.bat

# Or use Python directly without activation
env\Scripts\python.exe [command]
```

### Option 3: PowerShell
```powershell
# Run the PowerShell script
.\activate_env.ps1

# Or activate manually (if execution policy allows)
.\env\Scripts\Activate.ps1
```

## Common Commands

### Backend Development
```cmd
# Navigate to backend directory
cd backend

# Run Django development server
..\env\Scripts\python.exe manage.py runserver

# Run migrations
..\env\Scripts\python.exe manage.py migrate

# Create superuser
..\env\Scripts\python.exe manage.py createsuperuser

# Install new packages
..\env\Scripts\pip.exe install package-name

# Update requirements.txt
..\env\Scripts\pip.exe freeze > requirements.txt
```

## Virtual Environment Structure
```
eduMindSolutions/
├── env/                    # Virtual environment
│   ├── Scripts/           # Executables (python.exe, pip.exe, etc.)
│   ├── Lib/              # Installed packages
│   └── pyvenv.cfg        # Configuration
├── backend/              # Django backend
├── frontend/             # React frontend
├── activate_env.bat      # Windows activation script
├── activate_env.ps1      # PowerShell activation script
└── VIRTUAL_ENV_GUIDE.md  # This guide
```

## Benefits of Virtual Environment
- **Isolation**: Project dependencies don't conflict with system Python
- **Reproducibility**: Exact package versions specified in requirements.txt
- **Clean Development**: Easy to reset or recreate environment
- **Multiple Projects**: Different projects can have different Python versions/packages

## Troubleshooting

### PowerShell Execution Policy Error
If you get execution policy errors, use the batch file or run Python directly:
```cmd
env\Scripts\python.exe manage.py runserver
```

### Package Installation Issues
Always use the virtual environment's pip:
```cmd
env\Scripts\pip.exe install package-name
```

### Deactivation
When the virtual environment is activated, simply type:
```cmd
deactivate
```

## Next Steps
1. Activate the virtual environment using one of the methods above
2. Navigate to the backend directory: `cd backend`
3. Run the Django server: `..\env\Scripts\python.exe manage.py runserver`
4. Your backend will be available at http://localhost:8000
