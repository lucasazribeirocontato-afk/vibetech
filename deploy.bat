@echo off
setlocal
cd /d "%~dp0"
set "RAMO="
for /f %%B in ('git branch --show-current') do set "RAMO=%%B"
if not "%RAMO%"=="main" (echo Use a pasta do repositorio, no branch main. & goto erro)
git pull --ff-only || goto erro
set "PENDENTE="
for /f "delims=" %%F in ('git status --porcelain --untracked-files^=no') do set "PENDENTE=1"
if defined PENDENTE (echo Existem mudancas nao enviadas. Rode enviar.bat primeiro. & goto erro)
call npm ci || goto erro
call npm test || goto erro
call npm run build || goto erro
set "OK="
set /p OK=Publicar em PRODUCAO na Cloudflare? (s/n): 
if /i not "%OK%"=="s" goto erro
call npx wrangler pages deploy dist --project-name vibetech --branch main || goto erro
echo.
echo Publicado.
pause
exit /b 0
:erro
echo.
echo PAROU. Nada mais sera feito.
pause
exit /b 1
