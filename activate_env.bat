@echo off
echo Activating Python virtual environment...
call env\Scripts\activate.bat
echo Virtual environment activated!
echo You can now run:
echo   - python manage.py runserver (from backend directory)
echo   - python manage.py migrate
echo   - python manage.py createsuperuser
echo   - pip install [package-name]
echo.
echo To deactivate, type: deactivate
cmd /k
