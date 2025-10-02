// Configuration pour L'Huître Musicienne
// Remplacez ces valeurs par vos vraies clés Supabase

const CONFIG = {
    // URL et clé publique de votre projet Supabase
    SUPABASE_URL: 'https://eoguhzecjascecrlvkal.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvZ3VoemVjamFzY2Vjcmx2a2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5OTgzNjYsImV4cCI6MjA3NDU3NDM2Nn0.3VuGMuKscTQ0ynektMeI1EY2dfnk0KBNpF4y3myT6Dc',
    
    // Plus besoin de backend Express - Supabase fait tout !
    USE_SUPABASE_DIRECT: true,
    
    // DEV: si false, ne redirige pas vers login quand pas connecté
    REQUIRE_LOGIN: false,
    AUTO_REQUIRE_LOGIN_IN_PROD: true,

    // URLs backend (dev par défaut, à remplacer en prod)
    API_BASE_URL: 'http://localhost:4001',
    BACKEND_URL: 'http://localhost:4001',
    
    // ID de la liste par défaut (sera créé dynamiquement)
    DEFAULT_LIST_ID: null
};

// Merge runtime overrides if provided (via runtime-config.js)
if (typeof window !== 'undefined' && window.RUNTIME_CONFIG) {
    try {
        const rc = window.RUNTIME_CONFIG;
        if (rc.API_BASE_URL) CONFIG.API_BASE_URL = rc.API_BASE_URL;
        if (rc.BACKEND_URL) CONFIG.BACKEND_URL = rc.BACKEND_URL;
        if (typeof rc.REQUIRE_LOGIN === 'boolean') CONFIG.REQUIRE_LOGIN = rc.REQUIRE_LOGIN;
        console.log('🧩 Runtime config applied:', rc);
    } catch (e) {
        console.warn('Failed to apply runtime config:', e);
    }
}

// Client Supabase - sera initialisé quand Supabase sera chargé
let supabaseClient = null;
let currentUser = null;
let currentListId = null;

// Auth loading state to prevent infinite redirects
let isAuthLoading = true;
let hasInitialized = false;
let authCheckInFlight = false; // debounce guard for checkCurrentSession
let loadingScreenShown = false; // avoid re-creating/loading screen repeatedly
let redirectedOnce = false; // ensure we only redirect a single time per load

// Initialisation Supabase et vérification auth
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing Supabase client...');
    
    // DEV bypass: sur localhost et REQUIRE_LOGIN=false, ne jamais rediriger
    try {
        const host = window.location.host || '';
        const path = window.location.pathname || '';
        const isLocalHost = host.startsWith('localhost') || host.startsWith('127.0.0.1');
        const onIndex = path === '/' || path.toLowerCase().endsWith('/index.html') || path.toLowerCase().endsWith('index.html');

        // En production (non-localhost), forcer le login si configuré, sauf override explicite
        if (!isLocalHost) {
            const autoFlag = typeof CONFIG.AUTO_REQUIRE_LOGIN_IN_PROD === 'boolean' ? CONFIG.AUTO_REQUIRE_LOGIN_IN_PROD : true;
            if (autoFlag && CONFIG.REQUIRE_LOGIN !== false) {
                CONFIG.REQUIRE_LOGIN = true;
                console.log('🔒 Production detected → REQUIRE_LOGIN=true');
            } else {
                console.log('🔓 Production override: REQUIRE_LOGIN remains', CONFIG.REQUIRE_LOGIN);
            }
        }
        if (isLocalHost && onIndex && CONFIG.REQUIRE_LOGIN === false) {
            console.log('🟢 DEV BYPASS ACTIVE (localhost + REQUIRE_LOGIN=false): showing app');
            isAuthLoading = false;
            showMainApp();
            return;
        }
    } catch (e) {
        console.warn('Bypass check failed (continuing):', e);
    }
    
    // Créer le client Supabase
    if (window.supabase && typeof window.supabase.createClient === 'function') {
        supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    } else {
        console.warn('⚠️ Supabase library not loaded; continuing without Supabase');
        supabaseClient = null;
    }
    
    // 1) Priorité au login local (fallback simple)
    const localIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const localUser = localStorage.getItem('currentUser');
    if (localIsLoggedIn && localUser) {
        console.log('✅ Local auth detected for user:', localUser, '- skipping Supabase session check');
        currentUser = null; // pas d'utilisateur Supabase dans ce mode
        isAuthLoading = false;
        showMainApp();
        return;
    }
    
    // 2) Sinon, vérifier la session Supabase (si dispo)
    let session = null;
    if (supabaseClient) {
        const res = await supabaseClient.auth.getSession();
        session = res?.data?.session || null;
    }
    
    if (session) {
        console.log('✅ Supabase session active for:', session.user.email);
        currentUser = session.user;
        isAuthLoading = false;
        showMainApp();
        await initializeUserList();
    } else {
        console.log('🔐 No session found');
        isAuthLoading = false;
        if (CONFIG.REQUIRE_LOGIN) {
            console.log('➡️ Login required by config - redirecting');
            if (!window.location.pathname.includes('login')) {
                window.location.href = 'login.html';
            }
        } else {
            console.log('🟢 REQUIRE_LOGIN=false -> showing app without auth');
            showMainApp();
        }
    }
});

// Fonction pour vérifier l'auth et rediriger si nécessaire
function checkAuthAndRedirect() {
    console.log('🔐 Checking authentication status...');
    
    // Si on est déjà sur une page de connexion, ne pas rediriger
    if (window.location.pathname.includes('login') || 
        window.location.pathname.includes('connexion')) {
        console.log('📱 Already on login page, showing page');
        return;
    }
    
    // Vérifier si l'utilisateur est connecté
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    
    if (!isLoggedIn || isLoggedIn !== 'true' || !currentUser) {
        console.log('🚫 User not authenticated, redirecting to login');
        window.location.href = 'login.html';
        return;
    }
    
    console.log('✅ User appears to be authenticated, showing main app');
    showMainApp();
}

// Fonction manquante pour afficher l'app principale
function showMainApp() {
    console.log('📱 Showing main app');
    const container = document.querySelector('.container');
    if (container) {
        container.style.display = 'block';
        container.style.visibility = 'visible';
    }
}

// API Helper functions
const API = {
    async call(endpoint, options = {}) {
        const token = await getAccessToken();
        
        console.log('🔗 API Call:', {
            endpoint,
            method: options.method || 'GET',
            hasToken: !!token,
            tokenPreview: token ? token.substring(0, 20) + '...' : 'No token'
        });
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(options.headers || {})
            },
            ...options
        };
        
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
            console.log('🔑 Authorization header added:', `Bearer ${token.substring(0, 20)}...`);
        } else {
            console.warn('⚠️ No access token available for API call');
        }
        
        console.log('📡 Sending request to:', `${CONFIG.API_BASE_URL}${endpoint}`);
        console.log('📋 Request headers:', config.headers);
        
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, config);
            
            console.log('📡 Response status:', response.status, response.statusText);
            console.log('📋 Response headers:', Object.fromEntries(response.headers.entries()));
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ API Error:', {
                    status: response.status,
                    statusText: response.statusText,
                    errorText
                });
                
                if (response.status === 401) {
                    console.error('🚫 401 Unauthorized - token may be invalid or expired');
                    // Could trigger logout here if needed
                }
                
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            const data = await response.json();
            console.log('✅ API Success:', data);
            return data;
            
        } catch (fetchError) {
            console.error('❌ Fetch error:', fetchError);
            throw fetchError;
        }
    },

    // Lists endpoints
    async getLists() {
        return this.call('/lists');
    },

    async createList(title = 'Ma Liste') {
        return this.call('/lists', {
            method: 'POST',
            body: JSON.stringify({ title })
        });
    },

    async getItems(listId) {
        return this.call(`/lists/${listId}/items`);
    },

    async addItem(listId, item) {
        return this.call(`/lists/${listId}/items`, {
            method: 'POST',
            body: JSON.stringify(item)
        });
    },

    async updateItem(itemId, updates) {
        return this.call(`/items/${itemId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
    },

    async confirmList(listId) {
        return this.call(`/lists/${listId}/confirm`, {
            method: 'POST'
        });
    },

    async downloadPDF(listId) {
        return this.call(`/lists/${listId}/pdf`);
    },

    async deleteItem(itemId) {
        return this.call(`/items/${itemId}`, {
            method: 'DELETE'
        });
    },

    async deleteList(listId) {
        return this.call(`/lists/${listId}`, {
            method: 'DELETE'
        });
    }
};

// Auth helper functions
async function getAccessToken() {
    if (!supabaseClient) {
        console.log('⚠️ No Supabase client - cannot get access token');
        return null;
    }
    
    try {
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        
        if (error) {
            console.error('❌ Error getting session for token:', error);
            return null;
        }
        
        if (session?.access_token) {
            console.log('✅ Access token retrieved:', {
                tokenLength: session.access_token.length,
                expiresAt: session.expires_at ? new Date(session.expires_at * 1000).toLocaleString() : 'No expiry',
                tokenPreview: session.access_token.substring(0, 30) + '...'
            });
            return session.access_token;
        } else {
            console.warn('⚠️ No access token in session:', {
                hasSession: !!session,
                sessionKeys: session ? Object.keys(session) : []
            });
            return null;
        }
    } catch (error) {
        console.error('❌ Error in getAccessToken:', error);
        return null;
    }
}

async function checkCurrentSession() {
    console.log('🚫 checkCurrentSession DÉSACTIVÉ pour éviter les boucles');
    return;
}

async function handleUserSignedIn(session) {
    console.log('🚫 handleUserSignedIn DISABLED - using localStorage only');
    // This function is disabled to prevent auto-refresh issues
    return;
}

function handleUserSignedOut() {
    console.log('🚫 handleUserSignedOut DISABLED - using localStorage only');
    // This function is disabled to prevent auto-refresh issues
    return;
}

async function initializeUserList() {
    if (!currentUser) {
        console.log('⚠️ No current user - skipping list initialization');
        return;
    }
    
    try {
        console.log('📋 Initializing user list...');
        
        // Récupérer les listes de l'utilisateur avec Supabase
        const { data: lists, error } = await supabaseClient
            .from('lists')
            .select('*')
            .eq('owner_id', currentUser.id)
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('❌ Error fetching lists:', error);
            return;
        }
        
        if (lists && lists.length > 0) {
            currentListId = lists[0].id;
            console.log('✅ Using existing list:', currentListId);
        } else {
            // Créer une nouvelle liste
            console.log('📝 Creating new default list...');
            const { data: newList, error: createError } = await supabaseClient
                .from('lists')
                .insert([{ 
                    title: 'Ma Liste de Courses',
                    owner_id: currentUser.id 
                }])
                .select()
                .single();
            
            if (createError) {
                console.error('❌ Error creating list:', createError);
                return;
            }
            
            currentListId = newList.id;
            console.log('✅ Created new list:', currentListId);
        }
        
    } catch (error) {
        console.error('❌ Error initializing user list:', error);
    }
}

// DETAILED LOGGING FUNCTIONS as requested
function logSessionDetails(session, context) {
    if (session) {
        console.group(`📋 Session Details (${context})`);
        console.log('✅ Session exists:', !!session);
        console.log('👤 User email:', session.user?.email || 'No email');
        console.log('🆔 User ID:', session.user?.id || 'No ID');
        console.log('🔑 Access token:', session.access_token ? 'Available (' + session.access_token.substring(0, 20) + '...)' : 'Not available');
        console.log('⏰ Expires at:', session.expires_at ? new Date(session.expires_at * 1000).toLocaleString() : 'No expiry');
        console.log('🔐 Refresh token:', session.refresh_token ? 'Available' : 'Not available');
        console.groupEnd();
    } else {
        console.log(`❌ No session (${context})`);
    }
}

function logLocalStorageAuth() {
    console.group('🗄️ localStorage Auth Check');
    
    // Check all Supabase related localStorage keys
    const keys = Object.keys(localStorage);
    const supabaseKeys = keys.filter(key => key.includes('supabase') || key.includes('auth'));
    
    console.log('🔍 Supabase-related keys found:', supabaseKeys.length);
    supabaseKeys.forEach(key => {
        const value = localStorage.getItem(key);
        if (key.includes('token') || key.includes('auth')) {
            console.log(`🔑 ${key}:`, value ? 'Present (' + value.substring(0, 30) + '...)' : 'Empty');
        } else {
            console.log(`📝 ${key}:`, value);
        }
    });
    
    // Check our custom keys
    console.log('📦 isLoggedIn:', localStorage.getItem('isLoggedIn'));
    console.log('👤 currentUser:', localStorage.getItem('currentUser'));
    
    console.groupEnd();
}

async function testAPICall(accessToken) {
    if (!accessToken) {
        console.log('⚠️ No access token to test API call');
        return;
    }
    
    try {
        console.log('🧪 Testing API call with token...');
        console.log('🔑 Token being tested:', accessToken.substring(0, 30) + '...');
        
        const response = await fetch(`${CONFIG.BACKEND_URL}/lists`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('📡 API Test Response:', {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok
        });
        console.log('📋 Response headers:', Object.fromEntries(response.headers.entries()));
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ API test successful - token is valid:', {
                dataType: typeof data,
                isArray: Array.isArray(data),
                length: Array.isArray(data) ? data.length : 'N/A',
                sample: data
            });
            return true;
        } else {
            const errorText = await response.text();
            console.error('❌ API test failed:', {
                status: response.status,
                statusText: response.statusText,
                errorText,
                tokenLength: accessToken.length
            });
            
            if (response.status === 401) {
                console.error('🚫 Token is invalid or expired!');
                console.error('🔍 Debug token info:', {
                    tokenStart: accessToken.substring(0, 50),
                    tokenEnd: accessToken.substring(accessToken.length - 50),
                    fullLength: accessToken.length
                });
            }
            return false;
        }
    } catch (error) {
        console.error('❌ API test error:', error);
        return false;
    }
}

// LOADING SCREEN FUNCTIONS
function showLoadingScreen() {
    // Avoid showing loading on login page and avoid duplicates
    if (window.location.pathname.endsWith('login.html')) {
        console.log('⏭️ Skipping loading screen on login page');
        return;
    }
    if (loadingScreenShown) {
        console.log('⏭️ Loading screen already shown');
        return;
    }
    console.log('⏳ Showing loading screen');
    
    // Hide main content
    const container = document.querySelector('.container');
    if (container) {
        container.style.display = 'none';
    }
    
    // Create or show loading screen
    let loadingScreen = document.getElementById('auth-loading-screen');
    if (!loadingScreen) {
        loadingScreen = document.createElement('div');
        loadingScreen.id = 'auth-loading-screen';
        loadingScreen.innerHTML = `
            <div style='
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                background: hsl(210 40% 98%);
                z-index: 9999;
                font-family: Arial, sans-serif;
            '>
                <div style='text-align: center;'>
                    <div style='
                        width: 50px;
                        height: 50px;
                        border: 4px solid #14b8a6;
                        border-top: 4px solid transparent;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 20px;
                    '></div>
                    <h2 style='color: hsl(221 83% 53%); margin: 0 0 10px 0;'>⏳ Vérification en cours...</h2>
                    <p style='color: hsl(215.4 16.3% 46.9%); margin: 0;'>Vérification de votre session...</p>
                </div>
            </div>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        `;
        document.body.appendChild(loadingScreen);
        loadingScreenShown = true;
    } else {
        loadingScreen.style.display = 'flex';
        loadingScreenShown = true;
    }
}

function hideLoadingScreen() {
    console.log('✅ Hiding loading screen');
    const loadingScreen = document.getElementById('auth-loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'none';
    }
}

function redirectToLogin() {
    const currentPath = window.location.pathname;
    if (!currentPath.endsWith('login.html') && !redirectedOnce) {
        redirectedOnce = true;
        console.log('🔄 Redirecting to login from:', currentPath, '(replace)');
        window.location.replace('login.html');
    } else {
        console.log('📍 Already on login page');
    }
}

// L'initialisation se fait maintenant directement via le DOMContentLoaded au début du fichier
