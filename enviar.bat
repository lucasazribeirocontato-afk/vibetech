@echo off
setlocal
cd /d "%~dp0"
git rev-parse --is-inside-work-tree >nul 2>&1 || (echo Esta pasta nao e um repositorio Git. Rode configurar.bat. & goto erro)
set "RAMO="
for /f %%B in ('git branch --show-current') do set "RAMO=%%B"
if not "%RAMO%"=="main" (echo Voce nao esta no branch main. & goto erro)
git pull --ff-only || goto erro
call npm ci || goto erro
call npm test || goto erro
call npm run build || goto erro

git add -A || goto erro
set "BLOQUEADO="
for /f "delims=" %%F in ('git diff --cached --name-only --diff-filter^=ACMR -- "*.env" "*.env.local" "*.dev.vars" "*.zip" "*.bundle" "*backup*.sql" "*.sql.bak"') do (
  echo BLOQUEADO: %%F
  set "BLOQUEADO=1"
)
if defined BLOQUEADO (git reset -q & echo Tire esses arquivos da pasta. Nada foi enviado. & goto erro)

git diff --cached --quiet
if not errorlevel 1 goto enviar
git status --short
set "OK="
set /p OK=Enviar essas mudancas e publicar? (s/n): 
if /i not "%OK%"=="s" (git reset -q & echo Nada foi enviado. & goto erro)
set "MSG="
set /p MSG=Descricao da mudanca: 
if not defined MSG set "MSG=Atualizacao do site"
set "MSG=%MSG:"=%"
git commit -m "%MSG%" || goto erro

:enviar
git push || goto erro
echo.
echo Enviado. Confira a publicacao no painel da Cloudflare.
pause
exit /b 0
:erro
echo.
echo PAROU. Leia a mensagem acima.
pause
exit /b 1
