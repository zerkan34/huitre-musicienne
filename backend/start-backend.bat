@echo off
echo ========================================
echo   L'Huitre Musicienne - Backend API
echo ========================================
echo.

REM Vérifier si Node.js est installé
node --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Node.js n'est pas installé ou pas dans le PATH
    echo Veuillez installer Node.js depuis https://nodejs.org
    pause
    exit /b 1
)

REM Vérifier si les dépendances sont installées
if not exist "node_modules" (
    echo Installation des dépendances...
    npm install
    if errorlevel 1 (
        echo ERREUR: Échec de l'installation des dépendances
        pause
        exit /b 1
    )
)

REM Vérifier la configuration
if not exist ".env" (
    echo ERREUR: Fichier .env manquant
    echo Veuillez configurer vos clés Supabase dans le fichier .env
    pause
    exit /b 1
)

echo Configuration trouvée, démarrage du serveur...
echo.
echo Backend disponible sur: http://localhost:4001
echo API Health Check: http://localhost:4001/health
echo.
echo Appuyez sur Ctrl+C pour arrêter le serveur
echo.

npm run dev
