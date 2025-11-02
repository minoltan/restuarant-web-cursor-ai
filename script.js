// Pagination settings
const ITEMS_PER_PAGE = 10;
let currentMenuPage = 1;
let currentReportPage = 1;
let currentAdminPage = 1;

// Default menu items
const DEFAULT_MENU_ITEMS = [
    { id: 1, name: 'Idly', price: 30.00, image: 'images/idly.jpg' },
    { id: 2, name: 'Vadai', price: 25.00, image: 'images/vadai.jpg' },
    { id: 3, name: 'Dosai', price: 50.00, image: 'images/dosai.jpg' },
    { id: 4, name: 'Idiyappam', price: 40.00, image: 'images/idiyappam.jpg' },
    { id: 5, name: 'Koththu', price: 80.00, image: 'images/koththu.jpg' },
    { id: 6, name: 'Tea', price: 15.00, image: 'images/tea.jpg' },
    { id: 7, name: 'Puttu', price: 45.00, image: 'images/puttu.jpg' },
    { id: 8, name: 'Boori', price: 35.00, image: 'images/boori.jpg' }
];

// Initialize localStorage
function initializeStorage() {
    if (!localStorage.getItem('menuItems')) {
        localStorage.setItem('menuItems', JSON.stringify(DEFAULT_MENU_ITEMS));
    }
    if (!localStorage.getItem('cart')) {
        localStorage.setItem('cart', JSON.stringify([]));
    }
    if (!localStorage.getItem('transactions')) {
        localStorage.setItem('transactions', JSON.stringify([]));
    }
    if (!localStorage.getItem('billCounter')) {
        localStorage.setItem('billCounter', '1');
    }
}

// Get menu items from localStorage
function getMenuItems() {
    return JSON.parse(localStorage.getItem('menuItems')) || [];
}

// Save menu items to localStorage
function saveMenuItems(items) {
    localStorage.setItem('menuItems', JSON.stringify(items));
}

// Get cart from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Get transactions from localStorage
function getTransactions() {
    return JSON.parse(localStorage.getItem('transactions')) || [];
}

// Save transactions to localStorage
function saveTransactions(transactions) {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Get next bill number
function getNextBillNumber() {
    const counter = parseInt(localStorage.getItem('billCounter')) || 1;
    localStorage.setItem('billCounter', String(counter + 1));
    return counter;
}

// Navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');

            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show target section
            sections.forEach(s => s.classList.remove('active'));
            const section = document.getElementById(targetSection);
            if (section) {
                section.classList.add('active');
            }

            // Special handling for different sections
            if (targetSection === 'reports') {
                loadReports();
                hideSidebar();
            } else if (targetSection === 'manage') {
                loadAdminMenuList();
                hideSidebar();
            } else if (targetSection === 'menu') {
                renderMenu();
                showSidebar();
            } else if (targetSection === 'cart') {
                renderCart();
                hideSidebar();
            } else if (targetSection === 'billing') {
                hideSidebar();
            }
        });
    });
}

// Pagination Helper Functions
function paginateArray(array, page, itemsPerPage) {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return array.slice(startIndex, endIndex);
}

function renderPagination(containerId, currentPage, totalPages, onPageChange) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    
    // Previous button
    html += `<button ${currentPage === 1 ? 'disabled' : ''} onclick="${onPageChange}(${currentPage - 1})">Previous</button>`;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        html += `<button onclick="${onPageChange}(1)">1</button>`;
        if (startPage > 2) {
            html += `<span class="pagination-info">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="${i === currentPage ? 'active' : ''}" onclick="${onPageChange}(${i})">${i}</button>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            html += `<span class="pagination-info">...</span>`;
        }
        html += `<button onclick="${onPageChange}(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    html += `<button ${currentPage === totalPages ? 'disabled' : ''} onclick="${onPageChange}(${currentPage + 1})">Next</button>`;
    
    // Page info
    html += `<span class="pagination-info">Page ${currentPage} of ${totalPages}</span>`;
    
    container.innerHTML = html;
}

// Render Menu with Pagination
function renderMenu(page = currentMenuPage) {
    currentMenuPage = page;
    const menuGrid = document.getElementById('menu-grid');
    const menuItems = getMenuItems();
    const totalPages = Math.ceil(menuItems.length / ITEMS_PER_PAGE);
    const paginatedItems = paginateArray(menuItems, page, ITEMS_PER_PAGE);

    menuGrid.innerHTML = '';

    paginatedItems.forEach(item => {
        const menuItemDiv = document.createElement('div');
        menuItemDiv.className = 'menu-item';
        menuItemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="menu-item-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%23999%22 font-family=%22Arial%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3E${item.name}%3C/text%3E%3C/svg%3E'">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">Rs. ${item.price.toFixed(2)}</div>
            </div>
        `;

        menuItemDiv.addEventListener('click', () => addToCart(item.id));
        menuGrid.appendChild(menuItemDiv);
    });

    renderPagination('menu-pagination', page, totalPages, 'goToMenuPage');
}

function goToMenuPage(page) {
    renderMenu(page);
}

// Add to Cart
function addToCart(itemId) {
    const cart = getCart();
    const menuItems = getMenuItems();
    const item = menuItems.find(m => m.id === itemId);

    if (!item) return;

    const existingItem = cart.find(c => c.id === itemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1
        });
    }

    saveCart(cart);
    updateCartCount();
    renderSidebarCart();
    
    // Show notification
    showNotification(`${item.name} added to cart!`);
}

// Update Cart Count (can be used for badge in future)
function updateCartCount() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    // You can add a badge to show cart count here
}

// Render Sidebar Cart
function renderSidebarCart() {
    const sidebarCartContainer = document.getElementById('sidebar-cart-items');
    const sidebarTotalElement = document.getElementById('sidebar-total');
    const cart = getCart();
    let total = 0;

    if (cart.length === 0) {
        sidebarCartContainer.innerHTML = '<div class="sidebar-cart-empty">Cart is empty<br>Click items to add</div>';
        sidebarTotalElement.textContent = '0.00';
        return;
    }

    sidebarCartContainer.innerHTML = '';

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'sidebar-cart-item';
        cartItemDiv.innerHTML = `
            <div class="sidebar-cart-item-info">
                <div class="sidebar-cart-item-header">
                    <div class="sidebar-cart-item-name">${item.name}</div>
                    <button class="sidebar-remove-btn" onclick="removeFromSidebarCart(${item.id})" title="Remove item">×</button>
                </div>
                <div class="sidebar-cart-item-details">
                    <span>Rs. ${item.price.toFixed(2)} × ${item.quantity}</span>
                </div>
                <div class="sidebar-cart-item-quantity-controls">
                    <button class="sidebar-quantity-btn" onclick="updateSidebarQuantity(${item.id}, -1)">-</button>
                    <span class="sidebar-quantity">${item.quantity}</span>
                    <button class="sidebar-quantity-btn" onclick="updateSidebarQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="sidebar-cart-item-price">Rs. ${itemTotal.toFixed(2)}</div>
        `;
        sidebarCartContainer.appendChild(cartItemDiv);
    });

    sidebarTotalElement.textContent = total.toFixed(2);
}

// Update Sidebar Quantity
function updateSidebarQuantity(itemId, change) {
    const cart = getCart();
    const item = cart.find(c => c.id === itemId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity < 1) {
            item.quantity = 1;
        }
        saveCart(cart);
        renderSidebarCart();
        renderCart();
        updateCartCount();
    }
}

// Remove from Sidebar Cart
function removeFromSidebarCart(itemId) {
    const cart = getCart();
    const newCart = cart.filter(c => c.id !== itemId);
    saveCart(newCart);
    renderSidebarCart();
    renderCart();
    updateCartCount();
}

// Render Cart
function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cart = getCart();

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
        return;
    }

    cartItemsContainer.innerHTML = '';

    cart.forEach(item => {
        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        cartItemDiv.innerHTML = `
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${item.id}, parseInt(this.value) - ${item.quantity})">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <div>Rs. ${item.price.toFixed(2)}</div>
            <div><strong>Rs. ${(item.price * item.quantity).toFixed(2)}</strong></div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        `;
        cartItemsContainer.appendChild(cartItemDiv);
    });
}

// Update Quantity
function updateQuantity(itemId, change) {
    const cart = getCart();
    const item = cart.find(c => c.id === itemId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity < 1) {
            item.quantity = 1;
        }
        saveCart(cart);
        renderCart();
        renderSidebarCart();
        updateCartCount();
    }
}

// Remove from Cart
function removeFromCart(itemId) {
    const cart = getCart();
    const newCart = cart.filter(c => c.id !== itemId);
    saveCart(newCart);
    renderCart();
    renderSidebarCart();
    updateCartCount();
}

// Clear Cart
function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        renderCart();
        renderSidebarCart();
        updateCartCount();
    }
}

// View Bill
function viewBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    // Switch to billing section
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('billing').classList.add('active');
    
    // Update nav
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    renderBill();
}

// Render Bill
function renderBill() {
    const billItemsContainer = document.getElementById('bill-items');
    const billTotalElement = document.getElementById('bill-total');
    const billNumberElement = document.getElementById('bill-number');
    const billDateElement = document.getElementById('bill-date');
    
    const cart = getCart();
    let total = 0;

    billItemsContainer.innerHTML = '';

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const billItemDiv = document.createElement('div');
        billItemDiv.className = 'bill-item';
        billItemDiv.innerHTML = `
            <div class="bill-item-info">
                <div class="bill-item-name">${item.name}</div>
                <div class="bill-item-quantity">Qty: ${item.quantity} × Rs. ${item.price.toFixed(2)}</div>
            </div>
            <div class="bill-item-total">Rs. ${itemTotal.toFixed(2)}</div>
        `;
        billItemsContainer.appendChild(billItemDiv);
    });

    billTotalElement.textContent = total.toFixed(2);
    billNumberElement.textContent = `Bill #${getNextBillNumber()}`;
    billDateElement.textContent = new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Print Bill
function printBill() {
    window.print();
}

// Pay Now - Show QR Code
function showQRCode() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const paymentText = `Payment for Restaurant Bill\nAmount: Rs. ${total.toFixed(2)}\nBill Date: ${new Date().toLocaleDateString()}`;

    const modal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-code-container');
    
    qrContainer.innerHTML = '';
    
    QRCode.toCanvas(qrContainer, paymentText, {
        width: 256,
        margin: 2,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error(error);
            qrContainer.innerHTML = '<p>Error generating QR code</p>';
        }
    });

    modal.classList.add('active');
}

// Close QR Modal
function closeQRModal() {
    const modal = document.getElementById('qr-modal');
    modal.classList.remove('active');
    
    // After payment, save transaction and clear cart
    const cart = getCart();
    if (cart.length > 0) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const billNumber = document.getElementById('bill-number').textContent;
        
        const transaction = {
            billNumber: billNumber,
            date: new Date().toISOString(),
            items: cart.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            total: total
        };

        const transactions = getTransactions();
        transactions.push(transaction);
        saveTransactions(transactions);

        // Clear cart
        saveCart([]);
        updateCartCount();
        
        showNotification('Payment successful! Transaction saved.');
    }
}

// Load Admin Menu List
function loadAdminMenuList(page = currentAdminPage) {
    currentAdminPage = page;
    const adminMenuList = document.getElementById('admin-menu-list');
    const menuItems = getMenuItems();
    const totalPages = Math.ceil(menuItems.length / ITEMS_PER_PAGE);
    const paginatedItems = paginateArray(menuItems, page, ITEMS_PER_PAGE);

    adminMenuList.innerHTML = '';

    if (menuItems.length === 0) {
        adminMenuList.innerHTML = '<p>No menu items. Add one using the form.</p>';
        renderPagination('admin-pagination', 1, 1, 'goToAdminPage');
        return;
    }

    paginatedItems.forEach(item => {
        const adminItemDiv = document.createElement('div');
        adminItemDiv.className = 'admin-menu-item';
        adminItemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="admin-menu-item-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect fill=%22%23ddd%22 width=%2280%22 height=%2280%22/%3E%3Ctext fill=%22%23999%22 font-family=%22Arial%22 font-size=%2210%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3E${item.name}%3C/text%3E%3C/svg%3E'">
            <div class="admin-menu-item-name">${item.name}</div>
            <div class="admin-menu-item-price">Rs. ${item.price.toFixed(2)}</div>
            <button class="btn-edit" onclick="editMenuItem(${item.id})">Edit</button>
            <button class="btn-delete" onclick="deleteMenuItem(${item.id})">Delete</button>
        `;
        adminMenuList.appendChild(adminItemDiv);
    });

    renderPagination('admin-pagination', page, totalPages, 'goToAdminPage');
}

function goToAdminPage(page) {
    loadAdminMenuList(page);
}

// Menu Form Handling
let editingItemId = null;

function setupMenuForm() {
    const form = document.getElementById('menu-form');
    const cancelBtn = document.getElementById('cancel-edit');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('item-name').value;
        const price = parseFloat(document.getElementById('item-price').value);
        const image = document.getElementById('item-image').value || 'images/default.jpg';

        const menuItems = getMenuItems();

        if (editingItemId) {
            // Update existing item
            const itemIndex = menuItems.findIndex(m => m.id === editingItemId);
            if (itemIndex !== -1) {
                menuItems[itemIndex] = {
                    ...menuItems[itemIndex],
                    name: name,
                    price: price,
                    image: image
                };
                saveMenuItems(menuItems);
                showNotification('Menu item updated!');
            }
            cancelEdit();
        } else {
            // Add new item
            const newId = menuItems.length > 0 ? Math.max(...menuItems.map(m => m.id)) + 1 : 1;
            menuItems.push({
                id: newId,
                name: name,
                price: price,
                image: image
            });
            saveMenuItems(menuItems);
            showNotification('Menu item added!');
        }

        form.reset();
        loadAdminMenuList();
        renderMenu();
    });

    cancelBtn.addEventListener('click', cancelEdit);
}

function editMenuItem(id) {
    const menuItems = getMenuItems();
    const item = menuItems.find(m => m.id === id);

    if (item) {
        editingItemId = id;
        document.getElementById('item-id').value = id;
        document.getElementById('item-name').value = item.name;
        document.getElementById('item-price').value = item.price;
        document.getElementById('item-image').value = item.image;
        document.getElementById('form-title').textContent = 'Edit Menu Item';
        document.getElementById('submit-btn').textContent = 'Update Item';
        document.getElementById('cancel-edit').style.display = 'inline-block';
    }
}

function cancelEdit() {
    editingItemId = null;
    document.getElementById('menu-form').reset();
    document.getElementById('form-title').textContent = 'Add New Menu Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-edit').style.display = 'none';
}

function deleteMenuItem(id) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        const menuItems = getMenuItems();
        const newItems = menuItems.filter(m => m.id !== id);
        saveMenuItems(newItems);
        loadAdminMenuList();
        renderMenu();
        showNotification('Menu item deleted!');
    }
}

// Load Reports
function loadReports() {
    const transactions = getTransactions();
    const selectedMonth = document.getElementById('report-month').value || 
        new Date().toISOString().slice(0, 7);

    const filteredTransactions = transactions.filter(t => {
        const transDate = new Date(t.date).toISOString().slice(0, 7);
        return transDate === selectedMonth;
    });

    renderReportSummary(filteredTransactions);
    renderReportTable(filteredTransactions, 1); // Reset to page 1 when filtering
}

function renderReportSummary(transactions) {
    const summaryContainer = document.getElementById('report-summary');
    
    const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = transactions.length;
    
    summaryContainer.innerHTML = `
        <h3>Summary for ${new Date(document.getElementById('report-month').value + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
        <div class="summary-item">
            <span>Total Transactions:</span>
            <strong>${totalTransactions}</strong>
        </div>
        <div class="summary-item">
            <span>Total Sales:</span>
            <strong>Rs. ${totalSales.toFixed(2)}</strong>
        </div>
        <div class="summary-item">
            <span>Average per Transaction:</span>
            <strong>Rs. ${totalTransactions > 0 ? (totalSales / totalTransactions).toFixed(2) : '0.00'}</strong>
        </div>
    `;
}

function renderReportTable(transactions, page = currentReportPage) {
    currentReportPage = page;
    const tableContainer = document.getElementById('report-table');
    const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
    const paginatedTransactions = paginateArray(transactions, page, ITEMS_PER_PAGE);
    
    if (transactions.length === 0) {
        tableContainer.innerHTML = '<p>No transactions found for the selected month.</p>';
        renderPagination('report-pagination', 1, 1, 'goToReportPage');
        return;
    }

    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>Bill Number</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
    `;

    paginatedTransactions.forEach(transaction => {
        const date = new Date(transaction.date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const itemsList = transaction.items.map(i => 
            `${i.name} (${i.quantity}×Rs. ${i.price.toFixed(2)})`
        ).join(', ');

        tableHTML += `
            <tr>
                <td>${transaction.billNumber}</td>
                <td>${date}</td>
                <td>${itemsList}</td>
                <td>Rs. ${transaction.total.toFixed(2)}</td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    tableContainer.innerHTML = tableHTML;
    renderPagination('report-pagination', page, totalPages, 'goToReportPage');
}

function goToReportPage(page) {
    const transactions = getTransactions();
    const selectedMonth = document.getElementById('report-month').value || 
        new Date().toISOString().slice(0, 7);
    const filteredTransactions = transactions.filter(t => {
        const transDate = new Date(t.date).toISOString().slice(0, 7);
        return transDate === selectedMonth;
    });
    renderReportTable(filteredTransactions, page);
    renderReportSummary(filteredTransactions);
}

// Show Notification
function showNotification(message) {
    // Simple notification - you can enhance this with a toast library
    alert(message);
}

// Show/Hide Sidebar
function showSidebar() {
    const sidebar = document.getElementById('billing-sidebar');
    if (sidebar && window.innerWidth > 768) {
        sidebar.style.display = 'flex';
    } else if (sidebar && window.innerWidth <= 480) {
        sidebar.classList.add('show');
    }
}

function hideSidebar() {
    const sidebar = document.getElementById('billing-sidebar');
    if (sidebar && window.innerWidth > 768) {
        sidebar.style.display = 'none';
    } else if (sidebar && window.innerWidth <= 480) {
        sidebar.classList.remove('show');
    }
}

// Event Listeners Setup
document.addEventListener('DOMContentLoaded', () => {
    initializeStorage();
    setupNavigation();
    setupMenuForm();
    renderMenu();

    // Set default month for report
    document.getElementById('report-month').value = new Date().toISOString().slice(0, 7);

    // Cart buttons
    document.getElementById('clear-cart').addEventListener('click', clearCart);
    document.getElementById('view-bill').addEventListener('click', viewBill);

    // Sidebar buttons
    document.getElementById('sidebar-view-bill').addEventListener('click', viewBill);
    document.getElementById('sidebar-clear-cart').addEventListener('click', clearCart);

    // Bill buttons
    document.getElementById('print-bill').addEventListener('click', printBill);
    document.getElementById('pay-now').addEventListener('click', showQRCode);

    // QR Modal
    document.getElementById('close-qr-modal').addEventListener('click', closeQRModal);
    document.querySelector('.close-modal').addEventListener('click', closeQRModal);
    document.getElementById('qr-modal').addEventListener('click', (e) => {
        if (e.target.id === 'qr-modal') {
            closeQRModal();
        }
    });

    // Report button
    document.getElementById('generate-report').addEventListener('click', loadReports);
    
    // Initial report load
    loadReports();

    // Initial sidebar render
    renderSidebarCart();
    showSidebar();

    // Handle window resize for sidebar visibility
    window.addEventListener('resize', () => {
        const currentSection = document.querySelector('.section.active');
        if (currentSection && currentSection.id === 'menu') {
            showSidebar();
        } else {
            hideSidebar();
        }
    });
});
