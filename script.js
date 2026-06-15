const ADMIN_PASSWORD = "Enes6341.#41xdE";

let products = JSON.parse(localStorage.getItem('aysu_pro_stok')) || [];
let selectedCartItems = [];
let base64ImageStr = "";

window.onload = function() {
    renderProducts();
    updateAdminStats();
};

function openPasswordModal() {
    document.getElementById('passwordModal').style.display = 'flex';
    document.getElementById('adminPasswordInput').focus();
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
    document.getElementById('adminPasswordInput').value = '';
}

function checkAdminPassword() {
    if (document.getElementById('adminPasswordInput').value === ADMIN_PASSWORD) {
        closePasswordModal();
        document.getElementById('userView').style.display = 'none';
        document.getElementById('adminView').style.display = 'block';
        updateAdminStats();
    } else {
        alert("Hatalı Şifre!");
    }
}

function exitAdminPanel() {
    document.getElementById('adminView').style.display = 'none';
    document.getElementById('userView').style.display = 'block';
}

function previewAndProcessImage(input) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const maxW = 400; 
                const scale = maxW / img.width;
                canvas.width = maxW;
                canvas.height = img.height * scale;
                
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                base64ImageStr = canvas.toDataURL('image/jpeg', 0.7);
                
                const preview = document.getElementById('imagePreview');
                preview.src = base64ImageStr;
                preview.style.display = "block";
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function updateAdminStats() {
    const total = products.length;
    const telefon = products.filter(p => p.category === 'telefon').length;
    const kilif = products.filter(p => p.category === 'kilif').length;
    const aksesuar = products.filter(p => p.category === 'aksesuar').length;
    
    const totalEl = document.getElementById('totalProducts');
    const telefonEl = document.getElementById('telefonCount');
    const kilifEl = document.getElementById('kilifCount');
    const aksesuarEl = document.getElementById('aksesuarCount');
    
    if(totalEl) totalEl.innerText = total;
    if(telefonEl) telefonEl.innerText = telefon;
    if(kilifEl) kilifEl.innerText = kilif;
    if(aksesuarEl) aksesuarEl.innerText = aksesuar;
}

function renderProducts() {
    const containers = {
        user: { telefon: document.getElementById('user-telefon-container'), kilif: document.getElementById('user-kilif-container'), aksesuar: document.getElementById('user-aksesuar-container') },
        admin: { telefon: document.getElementById('admin-telefon-container'), kilif: document.getElementById('admin-kilif-container'), aksesuar: document.getElementById('admin-aksesuar-container') }
    };

    Object.keys(containers.user).forEach(k => { containers.user[k].innerHTML = ''; containers.admin[k].innerHTML = ''; });
    let counts = { telefon: 0, kilif: 0, aksesuar: 0 };

    products.forEach((product, index) => {
        let stockClass = "status-var";
        if(product.stockStatus === "Son Cihaz!") stockClass = "status-son";
        if(product.stockStatus === "Tükendi") stockClass = "status-yok";

        const isSelected = selectedCartItems.includes(index);
        const selectBtnText = isSelected ? `<i class="fas fa-check"></i> Listede` : `<i class="fas fa-plus"></i> Listeme Ekle`;
        const selectBtnClass = isSelected ? "btn-select-item selected" : "btn-select-item";

        const quickWaText = encodeURIComponent(`Merhaba Aysu İletişim, dükkan vitrininizdeki "${product.name}" (${product.price}) ürünü hakkında bilgi almak istiyorum.`);
        const quickWaUrl = `https://wa.me/905055498591?text=${quickWaText}`;

        const userCard = `
            <div class="product-card">
                <span class="badge-condition">${product.condition}</span>
                <span class="badge-stock ${stockClass}">${product.stockStatus}</span>
                <img src="${product.img || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'}" onerror="this.src='https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'">
                <div class="product-details">
                    <h4>${product.name}</h4>
                    <div class="price">${product.price}</div>
                    <div class="desc">${product.desc}</div>
                    <div class="card-actions-row">
                        <button class="${selectBtnClass}" onclick="toggleCartItem(${index})">${selectBtnText}</button>
                        <a href="${quickWaUrl}" target="_blank" class="btn-quick-wa"><i class="fab fa-whatsapp"></i></a>
                    </div>
                </div>
            </div>
        `;

        const adminCard = `
            <div class="admin-item">
                <div>
                    <strong>${product.name}</strong> <span style="color:#ef4444; font-size:0.8rem;">(${product.price})</span>
                    <div style="font-size:0.7rem; color:#94a3b8;">${product.condition} | ${product.stockStatus}</div>
                </div>
                <button class="delete-btn" onclick="deleteProduct(${index})"><i class="fas fa-trash"></i> Sil</button>
            </div>
        `;

        if (containers.user[product.category]) {
            containers.user[product.category].insertAdjacentHTML('beforeend', userCard);
            containers.admin[product.category].insertAdjacentHTML('beforeend', adminCard);
            counts[product.category]++;
        }
    });

    if (counts.telefon === 0) containers.telefon.innerHTML = `<p class="empty-text">Telefon stoku güncelleniyor...</p>`;
    if (counts.kilif === 0) containers.kilif.innerHTML = `<p class="empty-text">Kılıf çeşitleri yakında burada!</p>`;
    if (counts.aksesuar === 0) containers.aksesuar.innerHTML = `<p class="empty-text">Aksesuar listesi güncelleniyor...</p>`;
}

function handleNewProduct() {
    const category = document.getElementById('prodCategory').value;
    const condition = document.getElementById('prodCondition').value;
    const stockStatus = document.getElementById('prodStockStatus').value;
    const name = document.getElementById('prodName').value;
    const price = document.getElementById('prodPrice').value;
    const desc = document.getElementById('prodDesc').value;

    if(!base64ImageStr) {
        alert("Lütfen telefon kamerasıyla bir fotoğraf çekin veya galeriden yükleyin!");
        return;
    }

    const newProduct = { category, condition, stockStatus, name, price, desc, img: base64ImageStr };
    products.push(newProduct);

    localStorage.setItem('aysu_pro_stok', JSON.stringify(products));
    
    document.getElementById('prodName').value = '';
    document.getElementById('prodPrice').value = '';
    document.getElementById('prodDesc').value = '';
    document.getElementById('prodImgFile').value = '';
    document.getElementById('imagePreview').style.display = "none";
    base64ImageStr = ""; 

    renderProducts();
    updateAdminStats();
    updateCartBar();
    alert("Ürün başarıyla çekilen fotoğrafla birlikte yüklendi!");
}

function toggleCartItem(index) {
    const position = selectedCartItems.indexOf(index);
    if (position === -1) {
        selectedCartItems.push(index);
    } else {
        selectedCartItems.splice(position, 1);
    }
    renderProducts();
}

function updateCartBar() {
    const bar = document.getElementById('cartBar');
    const countSpan = document.getElementById('cartCount');
    
    if (selectedCartItems.length > 0) {
        bar.style.display = "block";
        countSpan.innerText = `${selectedCartItems.length} Ürün Seçildi`;
    } else {
        bar.style.display = "none";
    }
}

function sendCartToWhatsApp() {
    let message = "Merhaba Aysu İletişim, sitenizden listeme eklediğim şu ürünler hakkında görüşmek istiyorum:\n\n";
    
    selectedCartItems.forEach((index, listIndex) => {
        const item = products[index];
        message += `${listIndex + 1}) ${item.name} - Fiyat: ${item.price} (${item.condition})\n`;
    });
    
    message += "\nCihazlar dükkanda mevcut mu, ayırtabilir miyim?";
    window.open(`https://wa.me/905055498591?text=${encodeURIComponent(message)}`, '_blank');
}

function sendDeviceOffer() {
    const model = document.getElementById('offerModel').value.trim();
    const storage = document.getElementById('offerStorage').value.trim();
    const state = document.getElementById('offerState').value.trim();

    if (!model || !storage || !state) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    const offerMessage = `Merhaba Aysu İletişim, elimdeki cihazı nakit satmak veya takas yapmak istiyorum.\n\nCihaz Bilgileri:\n- Model: ${model}\n- Hafıza: ${storage}\n- Kozmetik/Durum: ${state}\n\nNe kadar fiyat verirsiniz?`;
    
    const waUrl = `https://wa.me/905055498591?text=${encodeURIComponent(offerMessage)}`;
    window.location.href = waUrl;
    
    document.getElementById('offerModel').value = '';
    document.getElementById('offerStorage').value = '';
    document.getElementById('offerState').value = '';
}

function deleteProduct(index) {
    if (confirm("Bu ürünü kalıcı olarak silmek istiyor musunuz?")) {
        products.splice(index, 1);
        localStorage.setItem('aysu_pro_stok', JSON.stringify(products));
        selectedCartItems = [];
        renderProducts();
        updateAdminStats();
        updateCartBar();
    }
}
