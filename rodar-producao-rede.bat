@echo off
chcp 65001 >nul
cd /d "%~dp0"

title Controle de atividades — producao na rede

echo.
echo  Build de producao + servidor na rede (porta 3001)
echo  Use depois de ja ter .env e PostgreSQL funcionando.
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Instale Node.js LTS: https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" call npm install

if not exist ".env" (
  echo Crie o arquivo .env (copie de .env.example e preencha).
  pause
  exit /b 1
)

call npx prisma generate
echo.
echo Gerando build (pode demorar um pouco)...
call npm run build
if errorlevel 1 (
  echo Build falhou.
  pause
  exit /b 1
)

echo.
echo Iniciando em http://IP-DESTE-PC:3001  (mesma rede)
echo Pare com Ctrl+C ou fechando a janela.
echo.

call npm run start:rede
pause
