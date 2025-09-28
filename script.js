let totalItems = 0;
let selectedItems = 0;
let shoppingList = [];
let currentBackendItems = []; // Items from API
let currentList = []; // All items for display

// Initialize on page load - SIMPLIFIED VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Content Loaded - initializing UI directly');
    
    // Simple initialization - no auth checks
    initializeProgress();
});

// OLD AUTH FUNCTION - DISABLED
function checkAuth() {
    console.log('🚫 Old checkAuth disabled - using Supabase auth from config.js');
    return true; // Let config.js handle auth
}

function initializeProgress() {
    console.log('🎨 Initializing Progress UI');
    
    // Initialiser la liste de courses vide si nécessaire
    if (!Array.isArray(shoppingList)) {
        shoppingList = [];
    }
    
    // Charger la liste depuis localStorage si elle existe
    loadShoppingListFromStorage();
    
    // Synchroniser l'UI avec la liste chargée
    syncUIWithShoppingList();
    
    // Mettre à jour l'affichage
    updateProgress();
    
    // Add event listeners
    const logoutBtn = document.getElementById('logoutBtn');
    const shoppingListBtn = document.getElementById('shoppingListBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
        console.log('✅ Logout button listener added');
    }
    
    if (shoppingListBtn) {
        shoppingListBtn.addEventListener('click', openShoppingList);
        console.log('✅ Shopping list button listener added');
    } else {
        console.error('❌ Shopping list button not found!');
    }
    
    console.log('✅ Progress UI initialized with', shoppingList.length, 'items');
}

function syncUIWithShoppingList() {
    try {
        console.log('🔄 Synchronizing UI with shopping list...');
        
        // Reset all checkboxes first
        document.querySelectorAll('.item').forEach(item => {
            const checkbox = item.querySelector('.checkbox');
            const quantitySelect = item.querySelector('.quantity-select');
            
            if (checkbox) checkbox.classList.remove('checked');
            if (item) item.classList.remove('checked');
            if (quantitySelect) quantitySelect.style.display = 'none';
        });
        
        // Check items that are in the shopping list
        if (Array.isArray(shoppingList)) {
            shoppingList.forEach(listItem => {
                const itemElement = document.querySelector(`[data-item="${listItem.name}"]`);
                if (itemElement) {
                    const checkbox = itemElement.querySelector('.checkbox');
                    const quantitySelect = itemElement.querySelector('.quantity-select');
                    
                    if (checkbox) checkbox.classList.add('checked');
                    if (itemElement) itemElement.classList.add('checked');
                    if (quantitySelect) {
                        quantitySelect.style.display = 'inline';
                        quantitySelect.value = listItem.quantity || 1;
                    }
                    console.log('✅ Synced item:', listItem.name, 'qty:', listItem.quantity);
                }
            });
        }
        
        console.log('🔄 UI sync completed');
    } catch (error) {
        console.error('Error syncing UI with shopping list:', error);
    }
}

function updateProgress() {
    try {
        const progressCountEl = document.getElementById('progress-count');
        const totalCountEl = document.getElementById('total-count');
        const progressFill = document.getElementById('progress-fill');
        const confirmBtn = document.getElementById('confirmListBtn');
        
        const selectedItems = Array.isArray(shoppingList) ? shoppingList.length : 0;
        const totalAvailableItems = document.querySelectorAll('.item').length;
        
        console.log('📊 Updating progress:', selectedItems, '/', totalAvailableItems);
        
        // Mettre à jour les compteurs
        if (progressCountEl) {
            progressCountEl.textContent = selectedItems;
        }
        if (totalCountEl) {
            totalCountEl.textContent = totalAvailableItems;
        }
        
        // Mettre à jour la barre de progression
        if (progressFill && totalAvailableItems > 0) {
            const percentage = (selectedItems / totalAvailableItems) * 100;
            progressFill.style.width = `${percentage}%`;
            console.log('📈 Progress bar updated:', percentage + '%');
        }
        
        // Afficher/masquer le bouton de confirmation
        if (confirmBtn) {
            if (selectedItems > 0) {
                confirmBtn.style.display = 'block';
                confirmBtn.disabled = false;
            } else {
                confirmBtn.style.display = 'none';
                confirmBtn.disabled = true;
            }
        }
        
        updateShoppingListDisplay();
    } catch (error) {
        console.error('Error updating progress:', error);
    }
}

function updateShoppingListDisplay() {
    try {
        // Mettre à jour le compteur de la liste
        const countElement = document.getElementById('listItemCount');
        if (countElement && Array.isArray(shoppingList)) {
            countElement.textContent = shoppingList.length;
        }
    } catch (error) {
        console.error('Error updating shopping list display:', error);
    }
}

function toggleItem(item) {
    if (!item || !item.dataset || !item.dataset.item) {
        console.error('❌ Invalid item:', item);
        return;
    }
    
    const checkbox = item.querySelector('.checkbox');
    const quantitySelect = item.querySelector('.quantity-select');
    const itemName = item.dataset.item;
    
    console.log('🔄 Toggling item:', itemName);
    
    if (checkbox.classList.contains('checked')) {
        // Décocher l'item - RETIRER de la liste de courses
        checkbox.classList.remove('checked');
        item.classList.remove('checked');
        quantitySelect.style.display = 'none';
        
        // Retirer de la liste locale
        shoppingList = shoppingList.filter(listItem => listItem.name !== itemName);
        console.log('➖ Item retiré de la liste:', itemName);
    } else {
        // Cocher l'item - AJOUTER à la liste de courses
        checkbox.classList.add('checked');
        item.classList.add('checked');
        quantitySelect.style.display = 'inline';
        
        const category = item.closest('.category').querySelector('.category-header span:last-child').textContent;
        const quantity = parseInt(quantitySelect.value) || 1;
        
        // Ajouter à la liste locale directement (mode local uniquement)
        const newItem = {
            name: itemName,
            quantity: quantity,
            category: category,
            checked: true
        };
        shoppingList.push(newItem);
        console.log('➕ Item ajouté à la liste:', newItem);
    }
    
    // Mettre à jour l'affichage
    updateProgress();
    updateShoppingListDisplay();
    saveShoppingList();
    
    console.log('📋 Liste actuelle:', shoppingList.length, 'articles');
}

async function saveShoppingList() {
    try {
        // Also save to localStorage as backup
        if (Array.isArray(shoppingList)) {
            localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
            console.log('Liste de courses sauvegardée localement:', shoppingList.length, 'items');
        }
    } catch (error) {
        console.error('Erreur lors de la sauvegarde locale:', error);
    }
}

async function loadShoppingList() {
    console.log('📋 Loading shopping list...');
    
    if (!currentListId) {
        console.log('⚠️ No current list ID, falling back to localStorage');
        loadShoppingListFromStorage();
        return;
    }
    
    if (typeof API === 'undefined') {
        console.log('⚠️ API not available, falling back to localStorage');
        loadShoppingListFromStorage();
        return;
    }
    
    try {
        console.log('🔄 Loading from API for list:', currentListId);
        currentBackendItems = await API.getItems(currentListId);
        
        // Convert backend items to frontend format
        shoppingList = currentBackendItems.map(item => ({
            name: item.name,
            quantity: item.quantity,
            category: item.category,
            id: item.id,
            checked: item.checked
        }));
        
        console.log('✅ Shopping list loaded from API:', shoppingList.length, 'items');
        updateShoppingListDisplay();
        updateProgress();
        syncUIWithBackend();
    } catch (error) {
        console.error('❌ Error loading from API:', error);
        // Fallback to localStorage for offline mode
        console.log('📦 Falling back to localStorage');
        loadShoppingListFromStorage();
    }
}

// Fallback: charger depuis localStorage
function loadShoppingListFromStorage() {
    try {
        const savedList = localStorage.getItem('shoppingList');
        if (savedList) {
            const parsed = JSON.parse(savedList);
            if (Array.isArray(parsed)) {
                shoppingList = parsed;
                console.log('Liste de courses chargée depuis localStorage:', shoppingList.length, 'items');
            } else {
                shoppingList = [];
            }
        } else {
            shoppingList = [];
        }
        
        updateShoppingListDisplay();
        updateProgress();
    } catch (error) {
        console.error('Erreur lors du chargement depuis localStorage:', error);
        shoppingList = [];
        updateShoppingListDisplay();
        updateProgress();
    }
}

// Function called from config.js after login
async function loadShoppingListFromAPI() {
    console.log('🔄 Loading shopping list from API...');
    
    // Don't load if auth is still in progress
    if (typeof isAuthLoading !== 'undefined' && isAuthLoading) {
        console.log('⏸️ Waiting for auth to complete before loading list');
        return;
    }
    
    await loadShoppingList();
}

async function logout() {
    console.log('👋 Logging out...');
    
    try {
        // Sauvegarder la liste actuelle avant de se déconnecter
        console.log('💾 Saving current shopping list before logout...');
        await saveShoppingList();
        
        // Vider seulement les données d'authentification
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('user');
        
        // Garder la shoppingList pour la prochaine connexion
        // localStorage.removeItem('shoppingList'); // Commenté pour préserver la liste

        console.log('✅ Shopping list preserved, redirecting to login');
        
        // Rediriger vers la page de connexion
        window.location.href = 'login.html';
    } catch (error) {
        console.error('❌ Logout error:', error);
        // Forcer la redirection même en cas d'erreur
        window.location.href = 'login.html';
    }
}

function openShoppingList() {
    // Créer le modal directement dans le HTML
    const modalHTML = `
        <div id="shoppingModal" class="modal-overlay" onclick="closeShoppingModal(event)">
            <div class="modal-container" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>🛒 Ma Liste de Courses</h2>
                    <button class="close-btn" onclick="closeShoppingModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div id="listContainer">${buildShoppingListHTML()}</div>
                </div>
                <div class="modal-actions">
                    <button class="btn-close" onclick="closeShoppingModal()">Fermer</button>
                    <button class="btn-clear" onclick="clearAllItems()">Vider</button>
                    <button class="btn-pdf" onclick="generatePDFFromList()">📄 PDF</button>
                    <button class="btn-share" onclick="sharePDFList()">📤 Partager PDF</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function buildShoppingListHTML() {
    if (shoppingList.length === 0) {
        return '<div style="text-align: center; color: #64748b; padding: 40px; font-style: italic;">Votre liste est vide. Sélectionnez des ingrédients !</div>';
    }

    let html = '<div style="display: flex; flex-direction: column; gap: 20px;">';

    // Grouper par catégorie
    const itemsByCategory = {};
    shoppingList.forEach(item => {
        if (!itemsByCategory[item.category]) {
            itemsByCategory[item.category] = [];
        }
        itemsByCategory[item.category].push(item);
    });

    // Afficher chaque catégorie
    for (const [category, items] of Object.entries(itemsByCategory)) {
        html += `
            <div>
                <h3 style="background: #14b8a6; color: white; padding: 8px 15px; margin: 0 0 10px 0; font-size: 16px; font-weight: bold; border-radius: 6px;">${category}</h3>
                <div style="display: flex; flex-direction: column; gap: 8px;">
        `;

        items.forEach((item, index) => {
            const globalIndex = shoppingList.findIndex(listItem => listItem.name === item.name);
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 15px; background: #f8fafc; border-left: 4px solid #14b8a6; border-radius: 6px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="width: 20px; height: 20px; background: #14b8a6; border-radius: 3px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">✓</span>
                        <span style="color: #1e293b; font-weight: 500;">${item.name}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <button onclick="adjustQuantity(${globalIndex}, -1)" style="background: #e2e8f0; border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: bold;">-</button>
                            <span style="min-width: 30px; text-align: center; font-weight: bold;">${item.quantity}</span>
                            <button onclick="adjustQuantity(${globalIndex}, 1)" style="background: #e2e8f0; border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: bold;">+</button>
                        </div>
                        <button onclick="deleteItem(${globalIndex})" style="background: #dc2626; border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;">🗑️</button>
                    </div>
                </div>
            `;
        });

        html += '</div></div>';
    }

    html += '</div>';
    return html;
}

function closeShoppingModal(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById('shoppingModal');
    if (modal) modal.remove();
}

function refreshModalContent() {
    const container = document.getElementById('listContainer');
    if (container) {
        container.innerHTML = buildShoppingListHTML();
    }
    updateShoppingListDisplay();
}

function adjustQuantity(index, change) {
    if (index >= 0 && index < shoppingList.length) {
        const item = shoppingList[index];
        const newQty = Math.max(1, Math.min(10, item.quantity + change));
        item.quantity = newQty;
        
        // Synchroniser avec la page principale
        const mainItem = document.querySelector(`[data-item="${item.name}"]`);
        if (mainItem) {
            const select = mainItem.querySelector('.quantity-select');
            if (select) select.value = newQty;
        }
        
        saveShoppingList();
        refreshModalContent();
    }
}

function deleteItem(index) {
    if (index >= 0 && index < shoppingList.length) {
        const item = shoppingList[index];
        
        // Décocher sur la page principale
        const mainItem = document.querySelector(`[data-item="${item.name}"]`);
        if (mainItem) {
            const checkbox = mainItem.querySelector('.checkbox');
            const quantitySelect = mainItem.querySelector('.quantity-select');
            
            checkbox.classList.remove('checked');
            mainItem.classList.remove('checked');
            quantitySelect.style.display = 'none';
        }
        
        // Retirer de la liste
        shoppingList.splice(index, 1);
        saveShoppingList();
        refreshModalContent();
        updateProgress();
    }
}

// Gestionnaire pour les changements de quantité
function handleQuantityChange(select, event) {
    // Empêcher la propagation pour éviter de déclencher toggleItem
    if (event) {
        event.stopPropagation();
    }
    
    const item = select.closest('.item');
    const itemName = item.dataset.item;
    const newQuantity = parseInt(select.value);
    
    console.log('🔢 Quantity changed for', itemName, 'to', newQuantity);
    
    // Mettre à jour dans la liste de courses (mode local uniquement)
    const listItem = shoppingList.find(item => item.name === itemName);
    if (listItem) {
        listItem.quantity = newQuantity;
        console.log('✅ Quantity updated locally:', listItem);
        
        updateShoppingListDisplay();
        saveShoppingList();
    }
}

// Fonction pour empêcher la propagation sur les selects
function stopEventPropagation(event) {
    event.stopPropagation();
}

function clearAllItems() {
    if (!confirm('Vider toute la liste de courses ?')) return;
    
    // Décocher tous les items
    shoppingList.forEach(item => {
        const mainItem = document.querySelector(`[data-item="${item.name}"]`);
        if (mainItem) {
            const checkbox = mainItem.querySelector('.checkbox');
            const quantitySelect = mainItem.querySelector('.quantity-select');
            
            checkbox.classList.remove('checked');
            mainItem.classList.remove('checked');
            quantitySelect.style.display = 'none';
        }
    });
    
    shoppingList = [];
    saveShoppingList();
    refreshModalContent();
    updateProgress();
}

function confirmShoppingList() {
    if (shoppingList.length === 0) {
        alert('Aucun article sélectionné !');
        return;
    }

    // Scroll vers le haut
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Créer le modal de confirmation avec le bon design
    const modalHTML = `
        <div id="confirmationModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;" onclick="closeConfirmationModal(event)">
            <div style="background: white; border-radius: 12px; padding: 30px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.2);" onclick="event.stopPropagation()">
                <div style="margin-bottom: 20px;">
                    <div style="width: 60px; height: 60px; background: #14b8a6; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px; font-size: 24px;">✅</div>
                    <h2 style="color: #1e293b; margin: 0 0 10px 0; font-size: 24px;">Liste Confirmée</h2>
                    <p style="color: #64748b; margin: 0 0 20px 0;">Votre liste de courses a été confirmée avec succès !</p>
                    <div style="background: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #14b8a6;">
                        <div style="font-size: 18px; font-weight: bold; color: #14b8a6;">${shoppingList.length}</div>
                        <div style="font-size: 14px; color: #64748b;">article${shoppingList.length > 1 ? 's' : ''} confirmé${shoppingList.length > 1 ? 's' : ''}</div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="closeConfirmationModal()" style="background: #e2e8f0; color: #64748b; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 500;">Parfait !</button>
                    <button onclick="openShoppingListFromConfirmation()" style="background: #14b8a6; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 500;">Voir Ma Liste</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Masquer le bouton de confirmation
    const confirmBtn = document.getElementById('confirmListBtn');
    if (confirmBtn) {
        confirmBtn.style.display = 'none';
    }
}

function closeConfirmationModal(event) {
    if (event && event.target !== event.currentTarget) return;
    
    const modal = document.getElementById('confirmationModal');
    if (modal) {
        modal.remove();
    }
}

function openShoppingListFromConfirmation() {
    closeConfirmationModal();
    setTimeout(() => {
        openShoppingList();
    }, 300);
}

function generateListPDF() {
    console.log('generateListPDF called, shoppingList:', shoppingList);
    
    if (shoppingList.length === 0) {
        alert('Votre liste est vide !');
        return;
    }
    
    // Vérifier que les bibliothèques sont chargées
    if (typeof window.jspdf === 'undefined' || typeof html2canvas === 'undefined') {
        alert('Erreur: Bibliothèques PDF non chargées. Veuillez recharger la page.');
        console.error('jsPDF disponible:', typeof window.jspdf);
        console.error('html2canvas disponible:', typeof html2canvas);
        return;
    }
    
    closeShoppingModal();
    setTimeout(() => {
        generatePDFFromList();
    }, 300);
}

function generatePDF() {
    generatePDFFromList();
}

async function generatePDFFromList() {
    if (shoppingList.length === 0) {
        alert('Aucun article dans votre liste de courses.');
        return;
    }
    
    // Fermer le modal avant de générer le PDF si il existe
    const modal = document.getElementById('shoppingModal');
    if (modal) {
        modal.remove();
    }

    console.log('📄 Génération PDF avec les couleurs L\'Huître Musicienne...');
    
    try {
        // Générer le PDF avec les bonnes couleurs L'Huître Musicienne
        const doc = new window.jspdf.jsPDF();
        
        // Couleurs L'Huître Musicienne
        const primaryColor = [34, 83, 120]; // hsl(221 83% 53%) en RGB
        const accentColor = [20, 184, 166]; // rgb(20, 184, 166)
        const textColor = [15, 23, 42]; // hsl(222.2 84% 4.9%) en RGB
        
        // En-tête avec logo et titre
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, 210, 40, 'F');
        
        // Titre en blanc
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont(undefined, 'bold');
        doc.text("L'HUÎTRE MUSICIENNE", 105, 20, { align: 'center' });
        
        doc.setFontSize(14);
        doc.setFont(undefined, 'normal');
        doc.text('Liste de Courses', 105, 30, { align: 'center' });
        
        // Date et utilisateur
        doc.setTextColor(...textColor);
        doc.setFontSize(10);
        const now = new Date();
        const dateStr = now.toLocaleDateString('fr-FR');
        const timeStr = now.toLocaleTimeString('fr-FR');
        doc.text(`Générée le ${dateStr} à ${timeStr}`, 20, 50);
        doc.text(`Par: ${localStorage.getItem('currentUser') || 'GUYVAUDO'}`, 20, 55);
        
        let yPos = 70;
        
        // Grouper par catégorie
        const itemsByCategory = {};
        shoppingList.forEach(item => {
            if (!itemsByCategory[item.category]) {
                itemsByCategory[item.category] = [];
            }
            itemsByCategory[item.category].push(item);
        });
        
        // Afficher chaque catégorie
        for (const [category, items] of Object.entries(itemsByCategory)) {
            // En-tête de catégorie avec couleur accent
            doc.setFillColor(...accentColor);
            doc.rect(20, yPos - 5, 170, 10, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text(category, 25, yPos + 2);
            
            yPos += 15;
            
            // Articles de la catégorie
            doc.setTextColor(...textColor);
            doc.setFont(undefined, 'normal');
            doc.setFontSize(11);
            
            items.forEach(item => {
                const checkbox = item.checked ? '☑' : '☐';
                const text = `${checkbox} ${item.name} (${item.quantity})`;
                doc.text(text, 25, yPos);
                yPos += 6;
                
                // Nouvelle page si nécessaire
                if (yPos > 280) {
                    doc.addPage();
                    yPos = 20;
                }
            });
            
            yPos += 5; // Espacement entre catégories
        }
        
        // Pied de page
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text('Généré par L\'Huître Musicienne - Liste de Courses', 105, 290, { align: 'center' });
        
        // Télécharger le PDF
        doc.save('ma-liste-courses-huitre-musicienne.pdf');
        
        showSuccessMessage();
        closeShoppingModal();
        
    } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
        alert('Erreur lors de la génération du PDF: ' + error.message);
    }
}

function showSuccessMessage() {
    // Créer une notification de succès
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, hsl(221 83% 53%) 0%, hsl(221 83% 45%) 100%);
        color: white;
        padding: 15px 25px;
        border-radius: 50px;
        font-weight: 600;
        box-shadow: 0 4px 20px rgba(59, 130, 246, 0.3);
        z-index: 10000;
        animation: slideInRight 0.5s ease-out;
    `;
    notification.innerHTML = '✅ PDF généré avec succès !';
    
    // Ajouter l'animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Supprimer après 4 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 500);
    }, 4000);
}

// Fonction d'initialisation sécurisée
function initializeApp() {
    try {
        console.log('Initializing L\'Huître Musicienne...');
        
        // Fallback: charger depuis localStorage pour le mode offline
        loadShoppingListFromStorage();
        
        // Initialiser la barre de progression
        updateProgress();
        
        console.log('✅ App initialized successfully');
    } catch (error) {
        console.error('❌ App initialization error:', error);
    }
}

// Initialiser au chargement de la page
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function syncUIWithBackend() {
    try {
        // Reset all checkboxes first
        document.querySelectorAll('.item').forEach(item => {
            const checkbox = item.querySelector('.checkbox');
            const quantitySelect = item.querySelector('.quantity-select');
            
            if (checkbox) checkbox.classList.remove('checked');
            if (item) item.classList.remove('checked');
            if (quantitySelect) quantitySelect.style.display = 'none';
        });
        
        // Check items that are in the shopping list
        if (Array.isArray(shoppingList)) {
            shoppingList.forEach(listItem => {
                const itemElement = document.querySelector(`[data-item="${listItem.name}"]`);
                if (itemElement) {
                    const checkbox = itemElement.querySelector('.checkbox');
                    const quantitySelect = itemElement.querySelector('.quantity-select');
                    
                    if (checkbox) checkbox.classList.add('checked');
                    if (itemElement) itemElement.classList.add('checked');
                    if (quantitySelect) {
                        quantitySelect.style.display = 'inline';
                        quantitySelect.value = listItem.quantity || 1;
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error syncing UI with backend:', error);
    }
}

function showLoginPage() {
    console.log('🔑 Should show login page');
    // Don't force redirect here - let config.js handle it
}

function hideLoginPage() {
    // Hide login elements if on same page
    const loginElements = document.querySelectorAll('.login-container, .auth-container');
    loginElements.forEach(el => {
        if (el) el.style.display = 'none';
    });
    console.log('🙈 Login elements hidden');
}

function showMainApp() {
    // Don't show main app if auth is still loading
    if (typeof isAuthLoading !== 'undefined' && isAuthLoading) {
        console.log('⏸️ Not showing main app - auth still loading');
        return;
    }
    
    const container = document.querySelector('.container');
    if (container) {
        container.style.display = 'block';
        container.style.visibility = 'visible';
    }
    console.log('✅ Main app shown');
}

function hideMainApp() {
    const container = document.querySelector('.container');
    if (container) {
        container.style.display = 'none';
    }
    console.log('🙈 Main app hidden');
}

function updateQuantityInList(selectElement) {
    const item = selectElement.closest('.item');
    const itemName = item.dataset.item;
    const newQuantity = parseInt(selectElement.value);
    
    // Mettre à jour dans la liste courante
    const listItem = currentList.find(item => item.name === itemName);
    if (listItem) {
        listItem.quantity = newQuantity;
        saveShoppingList();
    }
}

// Fonction pour partager le PDF de la liste
async function sharePDFList() {
    console.log('📤 Generating PDF for sharing...');
    
    try {
        // Générer le PDF avec les bonnes couleurs
        const doc = new window.jspdf.jsPDF();
        
        // Couleurs L'Huître Musicienne
        const primaryColor = [34, 83, 120]; // hsl(221 83% 53%) en RGB
        const accentColor = [20, 184, 166]; // rgb(20, 184, 166)
        const textColor = [15, 23, 42]; // hsl(222.2 84% 4.9%) en RGB
        
        // En-tête avec logo et titre
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, 210, 40, 'F');
        
        // Titre en blanc
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont(undefined, 'bold');
        doc.text("L'HUÎTRE MUSICIENNE", 105, 20, { align: 'center' });
        
        doc.setFontSize(14);
        doc.setFont(undefined, 'normal');
        doc.text('Liste de Courses', 105, 30, { align: 'center' });
        
        // Date et utilisateur
        doc.setTextColor(...textColor);
        doc.setFontSize(10);
        const now = new Date();
        const dateStr = now.toLocaleDateString('fr-FR');
        const timeStr = now.toLocaleTimeString('fr-FR');
        doc.text(`Générée le ${dateStr} à ${timeStr}`, 20, 50);
        doc.text(`Par: ${localStorage.getItem('currentUser') || 'GUYVAUDO'}`, 20, 55);
        
        let yPos = 70;
        
        if (shoppingList.length === 0) {
            doc.setFontSize(12);
            doc.text('Votre liste est vide.', 20, yPos);
        } else {
            // Grouper par catégorie
            const itemsByCategory = {};
            shoppingList.forEach(item => {
                if (!itemsByCategory[item.category]) {
                    itemsByCategory[item.category] = [];
                }
                itemsByCategory[item.category].push(item);
            });
            
            // Afficher chaque catégorie
            for (const [category, items] of Object.entries(itemsByCategory)) {
                // En-tête de catégorie avec couleur accent
                doc.setFillColor(...accentColor);
                doc.rect(20, yPos - 5, 170, 10, 'F');
                
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(12);
                doc.setFont(undefined, 'bold');
                doc.text(category, 25, yPos + 2);
                
                yPos += 15;
                
                // Articles de la catégorie
                doc.setTextColor(...textColor);
                doc.setFont(undefined, 'normal');
                doc.setFontSize(11);
                
                items.forEach(item => {
                    const checkbox = item.checked ? '☑' : '☐';
                    const text = `${checkbox} ${item.name} (${item.quantity})`;
                    doc.text(text, 25, yPos);
                    yPos += 6;
                    
                    // Nouvelle page si nécessaire
                    if (yPos > 280) {
                        doc.addPage();
                        yPos = 20;
                    }
                });
                
                yPos += 5; // Espacement entre catégories
            }
        }
        
        // Pied de page
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text('Généré par L\'Huître Musicienne - Liste de Courses', 105, 290, { align: 'center' });
        
        // Convertir en blob pour le partage
        const pdfBlob = doc.output('blob');
        const pdfFile = new File([pdfBlob], 'ma-liste-courses.pdf', { type: 'application/pdf' });
        
        // Vérifier si l'API Web Share est disponible
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
            console.log('📱 Using Web Share API...');
            await navigator.share({
                title: 'Ma Liste de Courses - L\'Huître Musicienne',
                text: 'Voici ma liste de courses générée par L\'Huître Musicienne',
                files: [pdfFile]
            });
        } else {
            console.log('📧 Fallback: Creating share options...');
            // Fallback : créer des liens de partage
            const pdfUrl = URL.createObjectURL(pdfBlob);
            
            // Créer un modal avec options de partage
            const shareModal = `
                <div id="shareModal" class="modal-overlay" onclick="closeShareModal(event)">
                    <div class="modal-container" onclick="event.stopPropagation()" style="max-width: 400px;">
                        <div class="modal-header">
                            <h2>📤 Partager ma liste</h2>
                            <button class="close-btn" onclick="closeShareModal()">&times;</button>
                        </div>
                        <div class="modal-body" style="text-align: center; padding: 20px;">
                            <p>Choisissez comment partager votre liste :</p>
                            <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 20px;">
                                <button onclick="shareViaWhatsApp('${pdfUrl}')" style="background: #25D366; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-size: 14px;">
                                    📱 WhatsApp
                                </button>
                                <button onclick="shareViaEmail('${pdfUrl}')" style="background: #EA4335; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-size: 14px;">
                                    📧 Email
                                </button>
                                <button onclick="downloadPDF('${pdfUrl}')" style="background: #1976D2; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-size: 14px;">
                                    💾 Télécharger PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', shareModal);
        }
        
    } catch (error) {
        console.error('❌ Error sharing PDF:', error);
        alert('Erreur lors de la génération du PDF pour le partage');
    }
}

// Fonctions de partage
function shareViaWhatsApp(pdfUrl) {
    const message = encodeURIComponent("Voici ma liste de courses de L'Huître Musicienne !");
    window.open(`https://wa.me/?text=${message}`, '_blank');
    // Note: WhatsApp Web ne permet pas l'envoi direct de fichiers, mais on peut envoyer le message
    downloadPDF(pdfUrl); // Télécharge aussi le PDF pour l'utilisateur
}

function shareViaEmail(pdfUrl) {
    const subject = encodeURIComponent("Ma Liste de Courses - L'Huître Musicienne");
    const body = encodeURIComponent("Bonjour,\n\nVoici ma liste de courses générée par L'Huître Musicienne.\n\nCordialement");
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    downloadPDF(pdfUrl); // Télécharge le PDF pour l'attacher manuellement
}

function downloadPDF(pdfUrl) {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = 'ma-liste-courses-huitre-musicienne.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    closeShareModal();
}

function closeShareModal() {
    const modal = document.getElementById('shareModal');
    if (modal) {
        modal.remove();
    }
}
