@echo off
cd /d "%~dp0"
echo Creating Python environment...
python -m venv .venv || goto :err
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
echo.
echo Installing packages. A ViGEmBus driver installer window will appear - click through it (Next / Install).
pip install -r requirements.txt || goto :err
echo.
echo Done! Now run start.bat
pause
exit /b 0
:err
echo Setup failed - see the error above.
pause
exit /b 1
