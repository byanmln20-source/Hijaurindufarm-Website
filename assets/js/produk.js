// ==========================================
// 1. FITUR KERANJANG BELANJA
// ==========================================
let keranjang = JSON.parse(localStorage.getItem('dataKeranjang')) || [];

function tambahKeKeranjang(nama, harga, gambar) {
    let barangAda = keranjang.find(item => item.nama === nama);

    if (barangAda) {
        barangAda.jumlah += 1;
    } else {
        keranjang.push({ nama: nama, harga: harga, gambar: gambar, jumlah: 1 });
    }

    localStorage.setItem('dataKeranjang', JSON.stringify(keranjang));
    perbaruiTampilanKeranjang();
    alert(nama + " berhasil dimasukkan ke keranjang!");
}

function perbaruiTampilanKeranjang() {
    const isiKeranjangEl = document.getElementById('isiKeranjang');
    const totalHargaEl = document.getElementById('totalHarga');
    const badgeKeranjangEls = document.querySelectorAll('a[href="#keranjangOffcanvas"] .badge'); 
    
    let total = 0;
    let totalBarang = 0;
    let htmlContent = '';

    if (keranjang.length === 0) {
        htmlContent = `
            <div class="text-center mt-5">
                <h1 style="font-size: 4rem;">📦</h1>
                <p class="text-muted mt-3">Keranjangmu masih kosong nih.</p>
                <a href="produk.html" class="btn btn-success rounded-pill px-4 mt-2">Mulai Belanja</a>
            </div>
        `;
    } else {
        keranjang.forEach((item, index) => {
            // Pembersihan titik harga seperti di checkout
            let hargaBersih = parseInt(item.harga.toString().replace(/[^0-9]/g, '')) || 0;
            let jumlahBarang = parseInt(item.jumlah) || 1;
            let subtotal = hargaBersih * jumlahBarang;

            total += subtotal;
            totalBarang += jumlahBarang;
            
            htmlContent += `
                <div class="d-flex align-items-center mb-3 p-2 border rounded-3 shadow-sm bg-white">
                    <img src="${item.gambar}" width="60" height="60" class="rounded object-fit-cover me-3">
                    <div class="flex-grow-1">
                        <h6 class="mb-0 fw-bold text-truncate" style="max-width: 140px;">${item.nama}</h6>
                        <small class="text-success fw-bold">Rp ${hargaBersih.toLocaleString('id-ID')}</small>
                        <br>
                        <small class="text-muted">Jumlah: ${jumlahBarang}</small>
                    </div>
                    <button class="btn btn-sm btn-light border-0 text-danger ms-2" onclick="hapusBarang(${index})">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/></svg>
                    </button>
                </div>
            `;
        });
    }

    if (isiKeranjangEl) isiKeranjangEl.innerHTML = htmlContent;

    badgeKeranjangEls.forEach(badge => {
        badge.innerText = totalBarang;
        badge.style.display = totalBarang > 0 ? 'inline-block' : 'none'; 
    });
    
    if (totalHargaEl) totalHargaEl.innerText = 'Rp ' + total.toLocaleString('id-ID');
}

function hapusBarang(index) {
    keranjang.splice(index, 1);
    localStorage.setItem('dataKeranjang', JSON.stringify(keranjang));
    perbaruiTampilanKeranjang();
}

function prosesCheckout() {
    if (keranjang.length === 0) {
        const warningEl = document.getElementById('peringatanCheckout');
        if(warningEl) {
            warningEl.style.display = 'block';
            warningEl.innerText = '⚠️ Keranjang kamu masih kosong!';
            setTimeout(() => { warningEl.style.display = 'none'; }, 3000);
        }
    } else {
        window.location.href = '/keranjang/checkout.html';
    }
}


// ==========================================
// 2. FITUR FILTER KATEGORI & PENCARIAN
// ==========================================
function inisialisasiKategori() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const productItems = document.querySelectorAll(".product-item");

    // Jika di halaman tersebut tidak ada tombol filter produk, hentikan fungsi agar tidak error
    if(filterButtons.length === 0 || productItems.length === 0) return;

    function jalankanFilter(targetKategori) {
        filterButtons.forEach(btn => {
            btn.classList.remove("btn-success");
            btn.classList.add("btn-outline-secondary", "bg-white");
            if (btn.getAttribute("data-target") === targetKategori) {
                btn.classList.remove("btn-outline-secondary", "bg-white");
                btn.classList.add("btn-success");
            }
        });

        productItems.forEach(item => {
            const kategoriProduk = item.getAttribute("data-category");
            if (targetKategori === "all" || kategoriProduk === targetKategori) {
                item.style.setProperty('display', 'block', 'important');
            } else {
                item.style.setProperty('display', 'none', 'important');
            }
        });
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", function() {
            const targetKategori = this.getAttribute("data-target");
            jalankanFilter(targetKategori);
        });
    });

    // Fitur baca Kolom Pencarian URL
    const urlParams = new URLSearchParams(window.location.search);
    const kategoriDariURL = urlParams.get('kategori');
    const kataPencarian = urlParams.get('cari');

    if (kataPencarian) {
        const keyword = kataPencarian.toLowerCase();
        
        filterButtons.forEach(btn => {
            btn.classList.remove("btn-success");
            btn.classList.add("btn-outline-secondary", "bg-white");
        });

        productItems.forEach(item => {
            const namaProduk = item.querySelector('.card-title').innerText.toLowerCase();
            if (namaProduk.includes(keyword)) {
                item.style.setProperty('display', 'block', 'important');
            } else {
                item.style.setProperty('display', 'none', 'important');
            }
        });
    } else if (kategoriDariURL) {
        jalankanFilter(kategoriDariURL);
    }
}


// ==========================================
// 3. JALANKAN SEMUA SAAT HALAMAN DIMUAT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    perbaruiTampilanKeranjang(); // Muat keranjang
    inisialisasiKategori();      // Muat tombol sortir produk
});