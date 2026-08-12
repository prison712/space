@echo off
chcp 65001
echo ======================================
echo 开始清理AI Agent临时缓存、日志垃圾
echo ======================================

:: 删除AI工具缓存文件夹
rmdir /s /q ".agents" 2>nul
rmdir /s /q ".asset-originals" 2>nul
rmdir /s /q ".claude" 2>nul
rmdir /s /q ".superpowers" 2>nul
rmdir /s /q ".vercel" 2>nul
rmdir /s /q ".worktrees" 2>nul
rmdir /s /q "curl" 2>nul
rmdir /s /q "docs" 2>nul
rmdir /s /q "media-output" 2>nul
rmdir /s /q "tmp" 2>nul
rmdir /s /q "tools" 2>nul
rmdir /s /q "video" 2>nul
rmdir /s /q "-o" 2>nul
rmdir /s /q "-p" 2>nul

:: 删除日志、临时文件、数据库、截图
del /f /q "*.log" 2>nul
del /f /q "*.db" 2>nul
del /f /q "*.txt" 2>nul
del /f /q "*.sql" 2>nul
del /f /q "args.json" 2>nul
del /f /q "screenshot_fullpage.png" 2>nul
del /f /q "*.err" 2>nul

echo.
echo ✅清理完成！
echo ⚠️ node_modules、.git、业务代码文件夹不会被删除
echo.
pause