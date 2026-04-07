@echo off
chcp 65001 >nul
cd /d "%~dp0"

title Controle de atividades — rede local

echo.
echo  ========================================
echo   Controle de atividades (rede local)
echo  ========================================
echo  Pasta: %CD%
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado.
  echo Instale a versao LTS: https://nodejs.org
  echo Depois execute este arquivo de novo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Instalando dependencias (só na primeira vez)...
  call npm install
  if errorlevel 1 (
    echo Falha no npm install.
    pause
    exit /b 1
  )
)

if not exist ".env" (
  if exist ".env.example" (
    copy /Y ".env.example" ".env" >nul
    echo [AVISO] Criado .env a partir de .env.example
    echo         Edite .env e configure EDIT_SESSION_SECRET e EDIT_PASSWORD_HASH_B64
    echo.
  )
)

echo [2/3] Prisma generate...
call npx prisma generate
if errorlevel 1 (
  echo Falha no prisma generate.
  pause
  exit /b 1
)

echo [3/3] Iniciando servidor (porta 3001, acessivel na rede)...
echo.
echo  --- COMO ACESSAR DE OUTRO PC NA MESMA REDE ---
echo  No navegador:  http://IP-DESTE-PC:3001
echo  Descubra o IP: abra CMD e digite:  ipconfig   (veja IPv4)
echo.
echo  Firewall: se nao abrir, libere a porta 3001 no Firewall do Windows.
echo  Para parar o sistema: feche esta janela ou Ctrl+C
echo.
echo  ========================================
echo.

call npm run dev:rede
echo.
pause
