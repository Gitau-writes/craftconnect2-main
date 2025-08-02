// --- View Switching Functions (Refactored for lazy-loaded partials) ---
const viewPaths = {
    // landing is embedded in index.html, no external fetch needed
    landing: null,
    register: 'views/register.html',
    login: 'views/login.html',
    homepage: 'views/homepage.html'
};
const viewCache = {};

function loadViewPartial(viewId) {
    return new Promise((resolve, reject) => {
        // Already fetched?
        if (viewCache[viewId]) {
            return resolve(viewCache[viewId]);
        }
        const path = viewPaths[viewId];
        if (!path) {
            // Attempt to grab existing markup embedded in DOM
            const embedded = document.getElementById(viewId);
            if (embedded) {
                viewCache[viewId] = embedded.outerHTML;
                return resolve(viewCache[viewId]);
            }
            return reject(new Error(`No path configured for view ${viewId}`));
        }
        fetch(path)
            .then(resp => {
                if (!resp.ok) throw new Error(`Failed to fetch ${path}`);
                return resp.text();
            })
            .then(html => {
                viewCache[viewId] = html;
                resolve(html);
            })
            .catch(reject);
    });
}

function showView(viewId) {
    console.log(`%c[UI] Showing view: ${viewId}`, 'color: #6f42c1; font-weight:bold');
    const app = document.getElementById('app');
    if (!app) {
        console.error('App container not found');
        return;
    }

    loadViewPartial(viewId)
        .then(html => {
            app.innerHTML = html;
            // Ensure the injected root element is visible (overrides default display:none on form-container)
            const first = app.firstElementChild;
            if (first) first.style.display = 'block';
            // After injecting, run view-specific setup
            if (viewId === 'homepage') {
                populateHomepage();
            }
        })
        .catch(err => console.error(err));
}

// --- Initial Data Loading ---
function loadInitialData(callback) {
    let categoriesLoaded = false;
    let productsLoaded = false;

    function checkCompletion() {
        if (categoriesLoaded && productsLoaded) {
            if (callback) callback();
        }
    }

    makeRequest('get_categories', {}, function(response) {
        if (response.success) {
            // Store categories globally for access in other functions
            window.categories = response.categories;
        } else {
            console.error('Failed to load categories');
        }
        categoriesLoaded = true;
        checkCompletion();
    });

    makeRequest('get_all_products', {}, function(response) {
        if (response.success) {
            // Store products globally for access in other functions
            window.products = response.products;
        } else {
            console.error('Failed to load products');
        }
        productsLoaded = true;
        checkCompletion();
    });
}

// --- Homepage Population ---
function populateHomepage() {
    console.log('%c[UI] Populating homepage...', 'color: #6f42c1;');
    if (!window.currentUser) return;

    document.getElementById('welcomeMessage').textContent = `Welcome, ${window.currentUser.name}!`;

    if (window.currentUser.role === 'admin') {
        console.log('[UI] Setting up Admin UI.');
        showAdminDashboard();
    } else if (window.currentUser.role === 'artisan') {
        console.log('[UI] Setting up Artisan UI.');
        setupArtisanUI();
    } else if (window.currentUser.role === 'buyer') {
        console.log('[UI] Setting up Buyer UI.');
        setupBuyerUI();
    }
}

// --- UI Setup for Roles ---
function setupArtisanUI() {
    document.getElementById('navTabs').innerHTML = `
        <button class="nav-tab active" onclick="showDashboardView(event)">Dashboard</button>
        <button class="nav-tab" onclick="showMyProductsView(event)">My Products</button>
        <button class="nav-tab" onclick="showMessagesView(event)">Messages</button>
    `;
    showDashboardView(); // Show default view
}

function setupBuyerUI() {
    document.getElementById('navTabs').innerHTML = `
        <button class="nav-tab active" onclick="showDashboardView(event)">Dashboard</button>
        <button class="nav-tab" onclick="showBuyerBrowseView(event)">Browse Products</button>
        <button class="nav-tab" onclick="showMessagesView(event)">My Inquiries</button>
    `;
    showDashboardView(); // Show default view
}

// --- View Renderers for Roles ---
function showDashboardView(event) {
    const dashboard = document.getElementById('dashboard');
    if (!dashboard) return;

    if (window.currentUser.role === 'artisan') {
        dashboard.innerHTML = `
            <div class="card"><h3>Quick Actions</h3><button class="btn" onclick="openProductModal()">Add New Product</button></div>
            <div class="card"><h3>Your Products</h3><div id="productList"></div></div>
        `;
        loadArtisanData();
    } else if (window.currentUser.role === 'buyer') {
        dashboard.innerHTML = `
            <div class="card"><h3>Categories</h3><div id="categoryList"></div></div>
            <div class="card"><h3>Featured Products</h3><div id="featuredProducts"></div></div>
        `;
        loadBuyerData();
    }
    
    if(event) updateActiveTab(event);
}

function loadArtisanData() {
    if (!currentUser || !currentUser.user_id) return;
    makeRequest('get_products', { artisan_id: currentUser.user_id }, function(response) {
        const productList = document.getElementById('productList');
        if (!productList) return;

        if (response.success && response.products) {
            if (response.products.length > 0) {
                productList.innerHTML = response.products.map(p => `<div class='product-item'>${p.name} - ${p.price} KES</div>`).join('');
            } else {
                productList.innerHTML = '<p>You have not added any products yet.</p>';
            }
        } else {
            console.error("Error loading artisan products: ", response.message);
            productList.innerHTML = '<p>Could not load your products at this time.</p>';
        }
    });
}

function loadBuyerData() {
    const categoryList = document.getElementById('categoryList');
    if (categoryList && window.categories) {
        categoryList.innerHTML = window.categories.map(c => `<div class='category-item'>${c.name}</div>`).join('');
    }

    const featuredProducts = document.getElementById('featuredProducts');
    if(featuredProducts){
        if(!window.products||window.products.length===0){
            // fetch then render
            makeRequest('get_all_products',{},function(resp){
                if(resp.success){ window.products=resp.products||[]; renderFeaturedProducts(); }
            });
        }else{
            renderFeaturedProducts();
        }
    }

    function renderFeaturedProducts(){
        // pick up to 5 random products each session
        const shuffled=[...window.products].sort(()=>Math.random()-0.5);
        const picks=shuffled.slice(0,5);
        featuredProducts.innerHTML = picks.map(p => `<div class='product-item'>${p.name}</div>`).join('');
    }
    }


function showMyProductsView(event) {
    const dashboard = document.getElementById('dashboard');
    if (dashboard) {
        dashboard.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="margin:0;">My Products</h2>
                <button class="btn btn-primary" onclick="openProductModal()">+ Add New Product</button>
            </div>
            <div id="artisanProductsGrid" class="products-grid"></div>
        `;
        loadArtisanProductsGrid();
    }
    if(event) updateActiveTab(event);
}

/* Load artisan products and display as card grid */
function loadArtisanProductsGrid() {
    makeRequest('get_artisan_products', {}, function(response) {
        const grid = document.getElementById('artisanProductsGrid');
        if (!grid) return;
        if (!response.success) {
            grid.innerHTML = `<p style='color:red;'>${response.message || 'Failed to load products.'}</p>`;
            return;
        }
        artisanProductsCache = response.products;
        if (artisanProductsCache.length === 0) {
            grid.innerHTML = `<div style="text-align:center; padding:40px; color:#666;">You haven't added any products yet.</div>`;
            return;
        }
        grid.innerHTML = artisanProductsCache.map(product => {
            const imgEl = product.image_url ?
                `<img src="${product.image_url}" alt="${product.name}" style="width:100%; height:200px; object-fit:cover;">` :
                '<div class="no-image-placeholder"></div>';
            const statusBadge = product.is_available==1 ? '' : '<span style="color:#c00; font-size:0.8rem;">(Unavailable)</span>';
            return `
                <div class="product-card">
                    ${imgEl}
                    <div class="product-info" style="padding:10px;">
                        <h5 class="product-name" style="margin:0 0 5px 0;">${product.name} ${statusBadge}</h5>
                        <p class="product-price" style="margin:0 0 5px 0;">KES ${parseFloat(product.price).toLocaleString()}</p>
                        <p class="product-stock" style="margin:0 0 10px 0;">Stock: ${product.stock_quantity}</p>
                        <div class="product-actions" style="display:flex; gap:5px;">
                            <button class="btn btn-secondary btn-sm" onclick="editProduct(${product.product_id})">Edit</button>
                            <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.product_id})">Delete</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    });
}

function showAllProductsView(event) {
    const dashboard = document.getElementById('dashboard');
    if(dashboard) dashboard.innerHTML = '<h2>Browse All Products</h2><p>Product browsing coming soon...</p>';
    if(event) updateActiveTab(event);
}

function showMessagesView(event) {
    const dashboard = document.getElementById('dashboard');
    if(dashboard) dashboard.innerHTML = '<h2>Messages</h2><p>Messaging coming soon...</p>';
    if(event) updateActiveTab(event);
}

// --- Artisan Homepage ---
function showArtisanHomepage() {
    const user = window.currentUser;
    const navTabs = document.getElementById('nav-tabs');
    navTabs.innerHTML = `
        <div class="nav-tab active" onclick="showArtisanView('dashboard', this)">Dashboard</div>
        <div class="nav-tab" onclick="showArtisanView('products', this)">Manage My Products</div>
        <div class="nav-tab" onclick="showArtisanView('inquiries', this)">My Inquiries</div>
    `;
    showArtisanView('dashboard');
}

function showArtisanView(viewName, tab) {
    if (tab) {
        document.querySelectorAll('#nav-tabs .nav-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
    }

    const dashboard = document.getElementById('homepage-dashboard');
    if (viewName === 'dashboard') {
        dashboard.innerHTML = '<h2>Artisan Dashboard</h2><p>Welcome back! Here you can manage your products and view inquiries from buyers.</p>';
    } else if (viewName === 'products') {
        dashboard.innerHTML = `
            <div class="admin-table-container">
                <h2>Manage My Products</h2>
                <button class="btn btn-primary add-product-btn" onclick="openAddProductModal()">+ Add New Product</button>
                <table class="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody id="artisanProductsTableBody"></tbody></table>
            </div>`;
        loadArtisanProducts();
    } else if (viewName === 'inquiries') {
        dashboard.innerHTML = '<h2>My Inquiries</h2><div id="inquiries-list">Loading inquiries...</div>';
        // loadInquiries(); // This function will need to be implemented
    }
}

let artisanProductsCache = [];

function loadArtisanProducts() {
    makeRequest('get_artisan_products', {}, function(response) {
        if (!response.success) return;
        artisanProductsCache = response.products;
        const productsTableBody = document.getElementById('artisanProductsTableBody');
        if (productsTableBody) {
            productsTableBody.innerHTML = artisanProductsCache.map(product => {
                const isAvailable = product.is_available == 1;
                const statusText = isAvailable ? '<span class="status-active">Available</span>' : '<span class="status-inactive">Unavailable</span>';
                const actionButton = isAvailable
                    ? `<button class="btn btn-sm btn-warning" onclick="deleteProduct(${product.product_id})">Deactivate</button>`
                    : `<button class="btn btn-sm btn-success" onclick="reactivateProduct(${product.product_id})">Reactivate</button>`;
                return `
                <tr>
                    <td>${product.product_id}</td>
                    <td>${product.name}</td>
                    <td>${product.category_name}</td>
                    <td>$${parseFloat(product.price).toFixed(2)}</td>
                    <td>${product.stock_quantity}</td>
                    <td>${statusText}</td>
                    <td class="actions">
                        <button class="btn btn-sm btn-primary" onclick="editProduct(${product.product_id})">Edit</button>
                        ${actionButton}
                    </td>
                </tr>`
            }).join('');
        }
    });
}

function openAddProductModal() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModalTitle').textContent = 'Add New Product';
    document.getElementById('product-status-group').style.display = 'none';
    
    loadCategoriesIntoModal();
    
    const modal = document.getElementById('productModal');
    if(modal) modal.style.display = 'block';
}

function editProduct(productId) {
    const product = artisanProductsCache.find(p => p.product_id == productId);
    if (!product) return;

    document.getElementById('productForm').reset();
    document.getElementById('productId').value = product.product_id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock_quantity;
    
    populateCategoryDropdown(product.category_id);

    document.getElementById('productStatus').value = product.is_available;
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('product-status-group').style.display = 'block';

    const modal = document.getElementById('productModal');
    if(modal) modal.style.display = 'block';
}

function handleProductFormSubmit(event) {
    event.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const isEditMode = !!productId;

    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: document.getElementById('productPrice').value,
        category_id: document.getElementById('productCategory').value,
        stock_quantity: document.getElementById('productStock').value,
        artisan_id: window.currentUser.user_id
    };

    let action = 'add_product';

    if (isEditMode) {
        action = 'update_product';
        productData.product_id = productId;
        productData.is_available = document.getElementById('productStatus').value;
    }

    makeRequest(action, productData, function(response) {
        if (response.success) {
            closeModal('productModal');
            loadArtisanProducts();
        } else {
            alert('Error saving product: ' + response.message);
        }
    });
}

function populateCategoryDropdown(selectedCategoryId) {
    const categoryDropdown = document.getElementById('productCategory');
    // Prevent re-populating if already done
    if (categoryDropdown.options.length > 1 && !selectedCategoryId) return;

    makeRequest('get_categories', {}, function(response) {
        if (response.success) {
            categoryDropdown.innerHTML = '<option value="">Select a Category</option>';
            response.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.category_id;
                option.textContent = category.name;
                if (category.category_id == selectedCategoryId) {
                    option.selected = true;
                }
                categoryDropdown.appendChild(option);
            });
        }
    });
}

function deleteProduct(productId) {
    if (!confirm('Are you sure you want to make this product unavailable?')) return;
    makeRequest('delete_product', { product_id: productId }, function(response) {
        if (response.success) loadArtisanProducts();
        else alert('Error: ' + response.message);
    });
}

function reactivateProduct(productId) {
    if (!confirm('Are you sure you want to make this product available again?')) return;
    const productData = { product_id: productId, is_available: 1 };
    makeRequest('update_product', productData, function(response) {
        if (response.success) loadArtisanProducts();
        else alert('Error: ' + response.message);
    });
}

// --- Admin Dashboard ---
let adminCharts = {};
let adminUsersCache = [];

function showAdminDashboard() {
    document.getElementById('navTabs').innerHTML = `
        <button class="nav-tab active" onclick="showAdminView('dashboard', event)">Dashboard</button>
        <button class="nav-tab" onclick="showAdminView('users', event)">Manage Users</button>
        <button class="nav-tab" onclick="showAdminView('products', event)">Manage Products</button>
    `;
    showAdminView('dashboard');
}

function showAdminView(viewName, event) {
    if (event) updateActiveTab(event);
    const dashboard = document.getElementById('dashboard');
    if (!dashboard) return;

    if (viewName === 'dashboard') {
        dashboard.innerHTML = `<div class="admin-charts">
            <div class="chart-container">
                <div class="chart-title">New User Registrations (Last 7 Days)</div>
                <canvas id="userRegistrationsChart"></canvas>
            </div>
            <div class="chart-container">
                <div class="chart-title">Products by Category</div>
                <canvas id="productsByCategoryChart"></canvas>
            </div>
        </div>`;
        initializeAdminCharts();
    } else if (viewName === 'users') {
        dashboard.innerHTML = `<div class="admin-table-container"><table class="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody id="usersTableBody"></tbody></table></div>`;
        loadUsersData();
    } else if (viewName === 'products') {
        dashboard.innerHTML = `<div class="admin-table-container"><table class="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody id="adminProductsTableBody"></tbody></table></div>`;
        loadAdminProducts();
    }
}

function loadUsersData(){
    makeRequest('admin_get_users', {}, function(resp){
        const body=document.getElementById('usersTableBody');
        if(!body) return;
        if(!resp.success){ body.innerHTML=`<tr><td colspan="6">${resp.message||'Error loading users'}</td></tr>`; return; }
        adminUsersCache=resp.users;
        const rows=resp.users.map(u=>`<tr><td>${u.user_id}</td><td>${u.name||u.full_name||''}</td><td>${u.email}</td><td>${u.role}</td><td>${u.is_active? 'Active':'Disabled'}</td><td><button class='btn btn-sm' onclick='adminEditUser(${u.user_id})'>Edit</button> <button class='btn btn-sm btn-danger' onclick='adminDeleteUser(${u.user_id})'>Delete</button></td></tr>`).join('');
        body.innerHTML=rows;
    });
}

function adminDeleteUser(userId){
    if(!confirm('Are you sure you want to permanently delete this user?')) return;
    makeRequest('admin_delete_user', { user_id:userId }, function(resp){
        if(resp.success){ loadUsersData(); }
        else alert(resp.message||'Failed to delete user');
    });
}

// legacy toggle (not used)
function adminToggleUser(userId, activate){
    const actionText = activate? 'activate':'deactivate';
    if(!confirm(`Are you sure you want to ${actionText} this user?`)) return;
    makeRequest('admin_toggle_user', { user_id:userId, activate }, function(resp){
        if(resp.success){
            loadUsersData();
        } else {
            alert(resp.message||'Failed to update user status');
        }
    });
}

/* -------- Admin User Edit Modal -------- */
function ensureUserEditModal(){
    if(document.getElementById('userEditModal')) return;
    const html=`<div id="userEditModal" class="modal"><div class="modal-content" style="max-width:500px;">
        <span class="close-btn" onclick="closeModal('userEditModal')">&times;</span>
        <h3>Edit User</h3>
        <form id="userEditForm" onsubmit="return adminSaveUser()">
            <input type="hidden" id="editUserId">
            <div class="form-group"><label for="editUserName">Name</label><input type="text" id="editUserName" required></div>
            <div class="form-group"><label for="editUserEmail">Email</label><input type="email" id="editUserEmail" required></div>
            <div class="form-group"><label for="editUserRole">Role</label><select id="editUserRole"><option value="buyer">Buyer</option><option value="artisan">Artisan</option><option value="admin">Admin</option></select></div>
            <div class="form-group"><label><input type="checkbox" id="editUserActive"> Active</label></div>
            <button type="submit" class="btn btn-primary">Save Changes</button>
        </form>
    </div></div>`;
    document.body.insertAdjacentHTML('beforeend', html);
}

function adminEditUser(userId){
    ensureUserEditModal();
    const modal=document.getElementById('userEditModal');
    const user=adminUsersCache.find(u=>u.user_id==userId);
    if(!user){ alert('User not found'); return; }
    document.getElementById('editUserId').value=user.user_id;
    document.getElementById('editUserName').value=user.name||user.full_name||'';
    document.getElementById('editUserEmail').value=user.email;
    document.getElementById('editUserRole').value=user.role;
    document.getElementById('editUserActive').checked=!!user.is_active;
    modal.style.display='block';
}

function adminSaveUser(){
    const user_id=document.getElementById('editUserId').value;
    const name=document.getElementById('editUserName').value.trim();
    const email=document.getElementById('editUserEmail').value.trim();
    const role=document.getElementById('editUserRole').value;
    const is_active=document.getElementById('editUserActive').checked?1:0;
    if(!name||!email){ alert('Name and email required'); return false; }
    makeRequest('admin_update_user', { user_id, name, email, role, is_active }, function(resp){
        if(resp.success){
            closeModal('userEditModal');
            loadUsersData();
        }else{
            alert(resp.message||'Failed to update user');
        }
    });
    return false;
}

/* Admin products list */
function loadAdminProducts(){
    makeRequest('admin_get_products_by_category', { category_id: 0 }, function(resp){
        const body=document.getElementById('adminProductsTableBody');
        if(!body) return;
        if(!resp.success){ body.innerHTML=`<tr><td colspan="7">${resp.message||'Error loading products'}</td></tr>`; return; }
        const list = resp.products || resp.data || [];
        const rows=list.map(p=>`<tr><td>${p.product_id}</td><td>${p.name}</td><td>${p.category_name||''}</td><td>${parseFloat(p.price).toLocaleString()}</td><td>${p.stock_quantity}</td><td>${p.is_available? 'Active':'Hidden'}</td><td><button class='btn btn-sm' onclick='adminEditProduct(${p.product_id})'>Edit</button> <button class='btn btn-sm btn-danger' onclick='adminDeleteProduct(${p.product_id})'>Delete</button></td></tr>`).join('');
        body.innerHTML=rows;
    });
}
 {
    makeRequest('admin_get_users', {}, function(response) {
        if (!response.success) return;
        adminUsersCache = response.users;
        const usersTableBody = document.getElementById('usersTableBody');
        if (usersTableBody) {
            usersTableBody.innerHTML = adminUsersCache.map(user => {
                const isActive = user.is_active == 1;
                const statusText = isActive ? '<span class="status-active">Active</span>' : '<span class="status-inactive">Inactive</span>';
                const actionButton = isActive 
                    ? `<button class="btn btn-sm btn-warning" onclick="deleteUser(${user.user_id})">Deactivate</button>`
                    : `<button class="btn btn-sm btn-success" onclick="reactivateUser(${user.user_id})">Reactivate</button>`;

                return `
                <tr>
                    <td>${user.user_id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>${statusText}</td>
                    <td class="actions">
                        <button class="btn btn-sm btn-primary" onclick="editUser(${user.user_id})">Edit</button>
                        ${actionButton}
                    </td>
                </tr>`}).join('');
        }
    });
}

function initializeAdminCharts() {
    Object.values(adminCharts).forEach(chart => chart && chart.destroy());
    adminCharts = {};
    try {
        const userCtx = document.getElementById('userRegistrationsChart').getContext('2d');
        adminCharts.userRegistrations = new Chart(userCtx, { type: 'line', data: { datasets: [{ label: 'User Registrations' }] } });
        const prodCtx = document.getElementById('productsByCategoryChart').getContext('2d');
        adminCharts.productsByCategory = new Chart(prodCtx, { type: 'pie', data: { datasets: [{ label: 'Products by Category' }] } });
        loadAdminChartData();
    } catch (e) {
        console.error("Error initializing charts: ", e);
    }
}

function loadAdminChartData() {
    const craftConnectColors = {
        lineBorder: '#a68a64',
        lineBackground: 'rgba(166, 138, 100, 0.2)',
        pieSliceBorders: '#ffffff',
        pieSlices: ['#a68a64', '#8b6f47', '#6d5635', '#c7b198', '#e1d7c6', '#4a3c31']
    };

    makeRequest('admin_get_user_registrations', {days: 7}, function(response) {
        if (response.success && adminCharts.userRegistrations) {
            const chartData = adminCharts.userRegistrations.data;
            chartData.labels = response.data.map(d => d.registration_date);
            chartData.datasets[0].data = response.data.map(d => d.count);
            chartData.datasets[0].borderColor = craftConnectColors.lineBorder;
            chartData.datasets[0].backgroundColor = craftConnectColors.lineBackground;
            chartData.datasets[0].tension = 0.3;
            chartData.datasets[0].fill = true;
            adminCharts.userRegistrations.update();
        }
    });

    makeRequest('admin_get_products_by_category', {}, function(response) {
        if (response.success && adminCharts.productsByCategory) {
            const chartData = adminCharts.productsByCategory.data;
            chartData.labels = response.data.map(d => d.category_name);
            chartData.datasets[0].data = response.data.map(d => d.product_count);
            chartData.datasets[0].backgroundColor = craftConnectColors.pieSlices;
            chartData.datasets[0].borderColor = craftConnectColors.pieSliceBorders;
            adminCharts.productsByCategory.update();
        }
    });
}

// --- Modals and Actions ---
function editUser(userId) {
    const user = adminUsersCache.find(u => u.user_id == userId);
    if (!user) return;

    document.getElementById('editUserId').value = user.user_id;
    document.getElementById('editUserName').value = user.name;
    document.getElementById('editUserEmail').value = user.email;
    document.getElementById('editUserRole').value = user.role;
    document.getElementById('editUserStatus').value = user.is_active;

    const modal = document.getElementById('editUserModal');
    if(modal) modal.style.display = 'block';
}

function handleUpdateUser(event) {
    event.preventDefault();
    const userId = document.getElementById('editUserId').value;
    const userData = {
        user_id: userId,
        name: document.getElementById('editUserName').value,
        email: document.getElementById('editUserEmail').value,
        role: document.getElementById('editUserRole').value,
        is_active: document.getElementById('editUserStatus').value
    };

    makeRequest('admin_update_user', userData, function(response) {
        if (response.success) {
            closeModal('editUserModal');
            loadUsersData(); // Refresh the user list
        } else {
            alert('Error updating user: ' + response.message);
        }
    });
}

function deleteUser(userId) {
    if (!confirm('Are you sure you want to deactivate this user? They will no longer be able to log in.')) {
        return;
    }

    makeRequest('admin_delete_user', { user_id: userId }, function(response) {
        if (response.success) {
            loadUsersData(); // Refresh the user list
        } else {
            alert('Error deactivating user: ' + response.message);
        }
    });
}

function reactivateUser(userId) {
    if (!confirm('Are you sure you want to reactivate this user? They will be able to log in again.')) {
        return;
    }

    const userData = { user_id: userId, is_active: 1 };

    makeRequest('admin_update_user', userData, function(response) {
        if (response.success) {
            loadUsersData(); // Refresh the user list
        } else {
            alert('Error reactivating user: ' + response.message);
        }
    });
}

function openProductModal() {
    console.log('Opening product modal...');
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Modal displayed');
        
        document.getElementById('productModalTitle').textContent = 'Add New Product';
        const submitBtn = document.querySelector('#productModal .btn-primary');
        if (submitBtn) {
            submitBtn.textContent = 'Save Product';
        }
        
        const form = document.getElementById('productForm');
        if (form) {
            form.reset();
            console.log('Form reset');
        }
        
        loadCategoriesIntoModal();
        
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    } else {
        console.error('Product modal not found!');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

function updateActiveTab(event) {
    if (!event || !event.target) return;
    document.querySelectorAll('#navTabs .nav-tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
}

function loadCategoriesIntoModal() {
    // If categories not yet loaded, fetch them first then recall this function
    if (!window.categories || window.categories.length === 0) {
        makeRequest('get_categories', {}, function(resp){
            if(resp.success){
                window.categories = resp.categories;
            }
            // call again to populate now that we (maybe) have data
            loadCategoriesIntoModal();
        });
        return;
    }
    const categorySelect = document.getElementById('productCategory');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="" disabled selected>Select Category</option>';
        window.categories.forEach(category => {
            const catId = category.category_id || category.id;
            const catName = category.name || category.category_name || category.label || `Category ${catId}`;
            categorySelect.innerHTML += `<option value="${catId}">${catName}</option>`;
        });
    }
}

function loadCategoriesIntoFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter && window.categories && window.categories.length > 0) {
        categoryFilter.innerHTML = '<option value="">All Categories</option>';
        window.categories.forEach(category => {
            categoryFilter.innerHTML += `<option value="${category.category_id}">${category.name}</option>`;
        });
    }
}

function filterProducts() {
    if (!window.products || window.products.length === 0) return;
    
    const searchTerm = document.getElementById('productSearch')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const priceFilter = document.getElementById('priceFilter')?.value || '';
    
    let filteredProducts = window.products.filter(product => {
        const matchesSearch = !searchTerm || 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            (product.artisan_name && product.artisan_name.toLowerCase().includes(searchTerm));
        
        const matchesCategory = !categoryFilter || product.category_id == categoryFilter;
        
        let matchesPrice = true;
        if (priceFilter) {
            const price = parseFloat(product.price);
            switch(priceFilter) {
                case '0-1000':
                    matchesPrice = price < 1000;
                    break;
                case '1000-5000':
                    matchesPrice = price >= 1000 && price < 5000;
                    break;
                case '5000-10000':
                    matchesPrice = price >= 5000 && price < 10000;
                    break;
                case '10000+':
                    matchesPrice = price >= 10000;
                    break;
            }
        }
        
        return matchesSearch && matchesCategory && matchesPrice;
    });
    
    displayProducts(filteredProducts);
}

function displayProducts(productsToShow) {
    const container = document.getElementById('productsGrid');
    if(!container) return;
    if (productsToShow.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666;">
                <p>No products found matching your criteria.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = productsToShow.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.image_url ? 
                    `<img src="${product.image_url}" alt="${product.name}" style="width: 100%; height: 200px; object-fit: cover;">` : 
                    'No Image'
                }
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">KES ${parseFloat(product.price).toLocaleString()}</div>
                <div class="product-artisan">by ${product.artisan_name || 'Unknown Artisan'}</div>
                <div class="product-location" style="font-size: 0.8rem; color: #888; margin-bottom: 10px;">${product.location || ''}</div>
                <button class="btn btn-primary" onclick="openInquiryModal(${product.product_id}, '${product.name}')">Send Inquiry</button>
            </div>
        </div>
    `).join('');
}

function loadArtisanProducts() {
    makeRequest('get_products', { artisan_id: currentUser.user_id }, function(response) {
        const container = document.getElementById('artisanProductsList');
        if (!container) return;

        if (response.success && response.products) {
            if (response.products.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: #666;">
                        <p>You haven't added any products yet.</p>
                        <button class="btn btn-primary" onclick="openProductModal()">Add Your First Product</button>
                    </div>
                `;
            } else {
                container.innerHTML = `
                    <div class="products-grid">
                        ${response.products.map(product => `
                            <div class="product-card">
                                <div class="product-image">
                                    ${product.image_url 
                                        ? `<img src="${product.image_url}" alt="${product.name}" style="width: 100%; height: 200px; object-fit: cover;">` 
                                        : '<div class="no-image-placeholder">No Image</div>' 
                                    }
                                </div>
                                <div class="product-info">
                                    <h5 class="product-name">${product.name}</h5>
                                    <p class="product-price">KES ${parseFloat(product.price).toLocaleString()}</p>
                                    <p class="product-stock">Stock: ${product.stock_quantity}</p>
                                    <div class="product-actions">
                                        <button class="btn btn-secondary btn-sm" onclick="editProduct(${product.product_id})">Edit</button>
                                        <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.product_id})">Delete</button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
            }
        } else {
            container.innerHTML = '<p>Error loading products: ' + (response.message || 'Unknown error') + '</p>';
        }
    });
}

function loadBuyerData() {
    if (categories.length > 0) {
        const categoryDiv = document.getElementById('categoryList');
        if (categoryDiv) {
            categoryDiv.innerHTML = categories.slice(0, 4).map(category => 
                `<button class="btn btn-secondary" style="margin: 5px;">${category.name}</button>`
            ).join('');
        }
    }
}

// --- Buyer Product Browsing ---
function showBuyerBrowseView(event){
    // ensure inquiry modal exists (in case homepage partial was cached before modal insertion)
    if(!document.getElementById('inquiryModal')){
        const modalHtml=`<div id="inquiryModal" class="modal"><div class="modal-content"><span class="close-btn" onclick="closeModal('inquiryModal')">&times;</span><h2>Send Inquiry</h2><form id="inquiryForm" onsubmit="return submitInquiryForm()"><input type="hidden" id="inquiryProductId"><input type="hidden" id="inquiryArtisanId"><div class="form-group"><label for="inquirySubject">Subject (optional)</label><input type="text" id="inquirySubject" placeholder="e.g. Custom size?"></div><div class="form-group"><label for="inquiryMessage">Message</label><textarea id="inquiryMessage" rows="4" required></textarea></div><button type="submit" class="btn btn-primary">Send Inquiry</button></form></div></div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }
    const dashboard=document.getElementById('dashboard');
    if(!dashboard) return;
    dashboard.innerHTML=`
        <div class="buyer-filters" style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:15px;">
            <input type="text" id="buyerSearchInput" class="form-control" placeholder="Search products..." style="max-width:200px;" oninput="applyBuyerFilters()">
            <select id="buyerCategoryFilter" class="form-select" style="max-width:180px;" onchange="applyBuyerFilters()">
                <option value="">All Categories</option>
            </select>
            <input type="number" id="buyerPriceMin" class="form-control" placeholder="Min Price" style="width:110px;" oninput="applyBuyerFilters()">
            <input type="number" id="buyerPriceMax" class="form-control" placeholder="Max Price" style="width:110px;" oninput="applyBuyerFilters()">
        </div>
        <div id="buyerProductsGrid" class="products-grid"></div>`;
    populateBuyerCategoryFilter();
    loadBuyerProducts();
    if(event) updateActiveTab(event);
}

let allBuyerProducts=[];

function populateBuyerCategoryFilter(){
    if(!window.categories){
        makeRequest('get_categories', {}, function(r){ if(r.success){ window.categories=r.categories; populateBuyerCategoryFilter(); }});
        return;
    }
    const sel=document.getElementById('buyerCategoryFilter');
    if(!sel) return;
    sel.innerHTML='<option value="">All Categories</option>';
    window.categories.forEach(c=>{ const id=c.category_id||c.id; const name=c.name||c.category_name||c.label; sel.innerHTML+=`<option value="${id}">${name}</option>`; });
}

function loadBuyerProducts(){
    makeRequest('get_all_products', {}, function(r){ if(!r.success){ document.getElementById('buyerProductsGrid').innerHTML='<p>Error loading products</p>'; return;} allBuyerProducts=r.products||[]; renderBuyerProducts(allBuyerProducts); });
}

function applyBuyerFilters(){
    const search=document.getElementById('buyerSearchInput').value.toLowerCase();
    const cat=document.getElementById('buyerCategoryFilter').value;
    const min=parseFloat(document.getElementById('buyerPriceMin').value)||0;
    const max=parseFloat(document.getElementById('buyerPriceMax').value)||Infinity;
    const filtered=allBuyerProducts.filter(p=>{
        const nameDesc=((p.name||'')+' '+(p.description||'')).toLowerCase();
        const matchSearch=nameDesc.includes(search);
        const matchCat=!cat || p.category_id==cat;
        const price=parseFloat(p.price)||0;
        const matchPrice=price>=min && price<=max;
        return matchSearch && matchCat && matchPrice;
    });
    renderBuyerProducts(filtered);
}

function renderBuyerProducts(list){
    const grid=document.getElementById('buyerProductsGrid');
    if(!grid) return;
    if(list.length===0){ grid.innerHTML='<p>No products match your filters.</p>'; return; }
    grid.innerHTML=list.map(p=>{
        const img=p.image_url?`<img src="${p.image_url}" alt="${p.name}" style="width:100%; height:200px; object-fit:cover;">`:'<div class="no-image-placeholder">No Image</div>';
        return `<div class="product-card">
            ${img}
            <div class="product-info" style="padding:10px;">
                <h5 class="product-name" style="margin:0 0 5px 0;">${p.name}</h5>
                <p class="product-price" style="margin:0 0 10px 0;">KES ${parseFloat(p.price).toLocaleString()}</p>
                <button class="btn btn-primary btn-sm" onclick="openInquiryModal(${p.product_id})">Inquire</button>
            </div>
        </div>`; }).join('');
}

function openInquiryModal(productId){
    const modal=document.getElementById('inquiryModal');
    if(!modal){ alert('Inquiry modal not found'); return; }
    const list = (typeof allBuyerProducts!=='undefined' && allBuyerProducts.length)? allBuyerProducts : (window.products||[]);
    const prod=list.find(p=>p.product_id==productId)||{};
    modal.querySelector('#inquiryProductId').value=productId;
    modal.querySelector('#inquiryArtisanId').value=prod.artisan_id||'';
        modal.querySelector('#inquirySubject').value='';
    modal.querySelector('#inquiryMessage').value='';
    modal.style.display='block';
}

function submitInquiryForm(e){
    if(e) e.preventDefault();
    const productId=document.getElementById('inquiryProductId').value;
    let artisanId=parseInt(document.getElementById('inquiryArtisanId').value||0,10);
    if(!artisanId) artisanId=null;
    const subject=document.getElementById('inquirySubject').value.trim();
    const message=document.getElementById('inquiryMessage').value.trim();
    if(!message){ alert('Please enter your inquiry'); return false; }
    const payload={ product_id: parseInt(productId,10), buyer_id: currentUser.user_id, artisan_id: artisanId, message };
    if(subject) payload.subject=subject;
    makeRequest('add_inquiry', payload, function(r){
        if(r.success){ alert('Inquiry sent'); closeModal('inquiryModal'); }
        else alert(r.message||'Failed to send inquiry');
    });
    return false;
}

function performQuickSearch() {
    const searchTerm = document.getElementById('quickSearch');
    if (searchTerm && searchTerm.value.trim()) {
        alert('Search functionality coming soon for: ' + searchTerm.value);
    }
}

function loadCategories() {
    makeRequest('get_categories', {}, function(response) {
        if (response.success) {
            categories = response.categories;
        } else {
            console.error('Failed to load categories:', response.message);
        }
    });
}
