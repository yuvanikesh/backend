@echo off
echo ========================================
echo Civic Platform Integration Test
echo ========================================
echo.

REM Kill any existing processes
echo Killing existing services...
taskkill /f /im python.exe >nul 2>&1
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 >nul

echo.
echo Step 1: Starting FastAPI Bridge Service...
echo ----------------------------------------
cd "C:\Users\sbi\civic-platform\fastapi-bridge"
call venv\Scripts\activate
start /min "FastAPI Bridge" cmd /c "python main.py"

REM Wait for FastAPI to start
timeout /t 5 >nul

REM Test FastAPI health
echo Testing FastAPI Bridge health...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8000/' -UseBasicParsing; Write-Host 'FastAPI Bridge: HEALTHY' } catch { Write-Host 'FastAPI Bridge: FAILED' }"

REM Test API endpoints
echo Testing API endpoints...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8000/api/issues' -UseBasicParsing; Write-Host 'Issues API: OK' } catch { Write-Host 'Issues API: FAILED' }"
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8000/api/statistics' -UseBasicParsing; Write-Host 'Statistics API: OK' } catch { Write-Host 'Statistics API: FAILED' }"

echo.
echo Step 2: Starting Web Dashboard...
echo ---------------------------------
cd "C:\Users\sbi\Desktop\Frontend\Web\admin-pannel-civic"
start /min "Web Dashboard" cmd /c "npm run dev"

REM Wait for Next.js to start
timeout /t 10 >nul

REM Test Next.js health
echo Testing Web Dashboard health...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing; Write-Host 'Web Dashboard: HEALTHY' } catch { Write-Host 'Web Dashboard: FAILED - May still be starting...' }"

echo.
echo ========================================
echo Integration Test Complete!
echo ========================================
echo.
echo Services Status:
echo - FastAPI Bridge: http://localhost:8000
echo - Web Dashboard:  http://localhost:3000
echo.
echo To view the integrated system:
echo 1. Open http://localhost:3000 in your browser
echo 2. The dashboard should display real civic complaint data
echo 3. Data is being served through the FastAPI bridge
echo.
echo Press any key to stop all services...
pause >nul

echo.
echo Stopping services...
taskkill /f /im python.exe >nul 2>&1
taskkill /f /im node.exe >nul 2>&1
echo Services stopped.
pause