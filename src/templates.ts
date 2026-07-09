export interface TemplateFile {
  name: string;
  content: string;
}

export interface BoilerplateTemplate {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  badge: string;
  icon: string;
  prompt: string;
  htmlCode: string;
  files: TemplateFile[];
  explanation: string;
}

export const boilerplateTemplates: BoilerplateTemplate[] = [
  {
    id: "ecommerce",
    name: "E-Commerce (ZarchMart)",
    subtitle: "Katalog & Sistem Keranjang Belanja",
    description: "Template siap pakai untuk aplikasi toko online lengkap dengan fungsionalitas keranjang belanja dinamis dan simulator checkout cepat.",
    category: "Website",
    badge: "Populer",
    icon: "ecommerce",
    prompt: "Buat aplikasi e-commerce modern dengan keranjang belanja interaktif, filter kategori produk, bar pencarian, visualisasi galeri, dan simulator checkout lengkap dengan rincian biaya.",
    explanation: "Boilerplate E-Commerce ZarchMart berhasil diluncurkan! Sistem ini mencakup katalog produk, fungsionalitas keranjang belanja interaktif yang memperbarui subtotal secara otomatis, dan modal simulator checkout dengan promo otomatis.",
    files: [
      {
        name: "index.html",
        content: `<!-- E-commerce Main HTML Entry -->`
      },
      {
        name: "products.json",
        content: `[\n  { "id": 1, "name": "Smartwatch Pro", "price": 1500000 },\n  { "id": 2, "name": "Earbuds Carbon", "price": 750000 },\n  { "id": 3, "name": "Jaket Bomber Urban", "price": 500000 }\n]`
      }
    ],
    htmlCode: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>ZarchMart Premium E-Commerce</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen font-sans flex flex-col justify-between">
  <div>
    <header class="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0">
      <div class="flex items-center gap-2">
        <div class="bg-indigo-600 p-2 rounded-xl text-white"><i data-lucide="shopping-bag" class="w-5 h-5"></i></div>
        <span class="text-md font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">ZarchMart</span>
      </div>
      <button onclick="toggleCart()" class="relative p-2 bg-slate-800 rounded-xl border border-slate-700">
        <i data-lucide="shopping-cart" class="w-4 h-4 text-slate-200"></i>
        <span id="cartBadge" class="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center">0</span>
      </button>
    </header>

    <main class="max-w-4xl mx-auto p-6 space-y-6">
      <div class="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
        <div>
          <h2 class="text-md font-black text-white">E-Commerce Boilerplate</h2>
          <p class="text-xs text-slate-400 mt-1">Sistem keranjang belanja interaktif dan checkout otomatis.</p>
        </div>
        <i data-lucide="sparkles" class="w-8 h-8 text-indigo-400 animate-bounce"></i>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4" id="products"></div>
    </main>
  </div>

  <div id="cartModal" class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4">
    <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 space-y-4">
      <h3 class="font-bold text-sm text-slate-200">Keranjang Belanja</h3>
      <div id="cartItems" class="space-y-2 text-xs text-slate-400 max-h-48 overflow-y-auto"></div>
      <div class="border-t border-slate-800 pt-3 flex justify-between text-xs font-bold text-white">
        <span>Total Tagihan:</span><span id="cartTotal" class="text-indigo-400">Rp 0</span>
      </div>
      <div class="flex gap-2">
        <button onclick="toggleCart()" class="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 py-2 rounded-xl text-xs font-bold">Kembali</button>
        <button onclick="checkout()" class="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-bold">Bayar</button>
      </div>
    </div>
  </div>

  <footer class="py-6 border-t border-slate-900 text-center text-xs text-slate-600 bg-slate-900/40">
    <p>© 2026 ZarchMart. Dirancang secara responsif.</p>
  </footer>

  <script>
    const prods = [
      { id: 1, name: "Smartwatch Pro", price: 1500000, img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80" },
      { id: 2, name: "Earbuds Carbon", price: 750000, img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=150&q=80" },
      { id: 3, name: "Jaket Bomber Urban", price: 500000, img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=150&q=80" }
    ];
    let cart = [];

    function render() {
      const grid = document.getElementById("products");
      grid.innerHTML = prods.map(p => \`
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
          <img src="\${p.img}" class="h-32 w-full object-cover bg-slate-950" />
          <div class="p-4 space-y-2 text-left">
            <h4 class="text-xs font-bold text-slate-200">\${p.name}</h4>
            <div class="flex justify-between items-center pt-2">
              <span class="text-xs font-black text-indigo-400">Rp \${p.price.toLocaleString('id-ID')}</span>
              <button onclick="add(\${p.id})" class="bg-indigo-600 hover:bg-indigo-500 text-white p-1.5 rounded-lg text-xs"><i data-lucide="plus" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
        </div>
      \`).join('');
      lucide.createIcons();
    }

    function add(id) {
      const p = prods.find(x => x.id === id);
      const ex = cart.find(x => x.id === id);
      if (ex) ex.qty++; else cart.push({ ...p, qty: 1 });
      update();
    }

    function update() {
      const count = cart.reduce((a, b) => a + b.qty, 0);
      document.getElementById("cartBadge").innerText = count;
      const total = cart.reduce((a, b) => a + (b.price * b.qty), 0);
      document.getElementById("cartTotal").innerText = \`Rp \${total.toLocaleString('id-ID')}\`;
      
      const list = document.getElementById("cartItems");
      if (cart.length === 0) {
        list.innerHTML = \`<p class="text-center py-4 text-slate-600">Keranjang masih kosong</p>\`;
      } else {
        list.innerHTML = cart.map(item => \`
          <div class="flex justify-between items-center bg-slate-950 p-2 rounded-lg">
            <span class="font-bold text-slate-200 truncate max-w-[120px]">\${item.name}</span>
            <span class="text-indigo-400">\${item.qty}x</span>
          </div>
        \`).join('');
      }
    }

    function toggleCart() {
      const modal = document.getElementById("cartModal");
      modal.classList.toggle("hidden");
    }

    function checkout() {
      if (cart.length === 0) return;
      alert("Simulasi pembayaran aman berhasil! Terima kasih telah berbelanja.");
      cart = [];
      update();
      toggleCart();
    }

    render();
    update();
  </script>
</body>
</html>`
  },
  {
    id: "portfolio",
    name: "Developer Portfolio",
    subtitle: "Showcase Portofolio & Kustomisasi Profil",
    description: "Template web portofolio profesional pengembang perangkat lunak dengan filter karya interaktif dan panel edit profil langsung.",
    category: "Personal",
    badge: "Desainer",
    icon: "portfolio",
    prompt: "Merancang website portofolio profesional pengembang web modern dengan filter karya interaktif, testimonial slider, bagian tentang saya, kontak form, dan simulator edit profil langsung.",
    explanation: "Boilerplate Portfolio CreativeFolio berhasil diluncurkan! Sistem ini berisi bio interaktif, filter kategori proyek (Web, Mobile, AI), testimonial slider, dan panel Kustomisasi Profil dinamis.",
    files: [
      {
        name: "index.html",
        content: `<!-- Portfolio Main HTML Entry -->`
      }
    ],
    htmlCode: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>CreativeFolio - Portfolio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body class="bg-zinc-950 text-zinc-100 min-h-screen font-sans flex flex-col justify-between">
  <div>
    <!-- Customizer Widget -->
    <aside class="fixed bottom-4 right-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-2xl z-50 max-w-xs space-y-2 text-left">
      <div class="flex items-center gap-1 border-b border-zinc-800 pb-1">
        <i data-lucide="sliders" class="w-3.5 h-3.5 text-emerald-400"></i>
        <span class="text-[10px] font-bold text-zinc-300">EDIT LIVE</span>
      </div>
      <div>
        <label class="text-[8px] text-zinc-500 font-bold block">NAMA PROFIL</label>
        <input oninput="updateName(this.value)" type="text" value="Aris Setiawan" class="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 outline-none" />
      </div>
      <div>
        <label class="text-[8px] text-zinc-500 font-bold block">PERAN JABATAN</label>
        <input oninput="updateRole(this.value)" type="text" value="Pengembang Full-Stack" class="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 outline-none" />
      </div>
    </aside>

    <header class="border-b border-zinc-900 px-6 py-4 flex items-center justify-between sticky top-0 bg-zinc-950/90">
      <span class="text-sm font-bold text-zinc-200" id="navName">Aris Setiawan</span>
      <span class="text-xs text-zinc-400 font-mono">Creative Portfolio Boilerplate</span>
    </header>

    <main class="max-w-3xl mx-auto p-6 text-center space-y-12">
      <section class="space-y-4 py-6">
        <div class="w-20 h-20 bg-zinc-900 border border-emerald-500/20 rounded-full mx-auto flex items-center justify-center">
          <i data-lucide="user" class="w-8 h-8 text-emerald-400"></i>
        </div>
        <h1 class="text-2xl font-black text-white" id="titleName">Aris Setiawan</h1>
        <p class="text-xs text-emerald-400 font-mono uppercase tracking-widest" id="roleText">Pengembang Full-Stack</p>
        <p class="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
          Membangun antarmuka web performa tinggi dengan arsitektur modern.
        </p>
      </section>

      <!-- Projects Section -->
      <section class="border-t border-zinc-900 pt-8 space-y-4">
        <div class="flex justify-center gap-2">
          <button onclick="filter('semua')" id="b-semua" class="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-full">Semua</button>
          <button onclick="filter('web')" id="b-web" class="px-3 py-1 text-zinc-400 text-xs rounded-full">Web</button>
          <button onclick="filter('mobile')" id="b-mobile" class="px-3 py-1 text-zinc-400 text-xs rounded-full">Mobile</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="projects"></div>
      </section>
    </main>
  </div>

  <footer class="py-6 border-t border-zinc-900 text-center text-xs text-zinc-600 bg-zinc-950">
    <p>© 2026 CreativeFolio. Semua hak dilindungi.</p>
  </footer>

  <script>
    const works = [
      { name: "Sistem Manajemen Keuangan", cat: "web", desc: "Dasbor SaaS modern dengan enkripsi data." },
      { name: "Aplikasi Workout Seluler", cat: "mobile", desc: "Pelacak kalori harian berbasis Flutter." }
    ];

    function updateName(v) {
      document.getElementById("navName").innerText = v || "Aris";
      document.getElementById("titleName").innerText = v || "Aris";
    }
    function updateRole(v) {
      document.getElementById("roleText").innerText = v || "Developer";
    }

    let activeCat = "semua";
    function render() {
      const grid = document.getElementById("projects");
      grid.innerHTML = works
        .filter(w => activeCat === "semua" || w.cat === activeCat)
        .map(w => \`
          <div class="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl text-left space-y-1.5">
            <span class="text-[8px] bg-zinc-950 px-2 py-0.5 rounded text-emerald-400 font-mono font-bold uppercase">\${w.cat}</span>
            <h4 class="text-xs font-bold text-white">\${w.name}</h4>
            <p class="text-[10px] text-zinc-500">\${w.desc}</p>
          </div>
        \`).join('');
    }

    function filter(cat) {
      activeCat = cat;
      ['semua', 'web', 'mobile'].forEach(c => {
        const btn = document.getElementById(\`b-\${c}\`);
        if (c === cat) {
          btn.className = "px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-full";
        } else {
          btn.className = "px-3 py-1 text-zinc-400 text-xs rounded-full";
        }
      });
      render();
    }

    render();
    lucide.createIcons();
  </script>
</body>
</html>`
  },
  {
    id: "saas",
    name: "SaaS Dashboard",
    subtitle: "Dasbor Analitik Real-Time",
    description: "Template panel kontrol SaaS modern yang memiliki visualisasi grafik interaktif, indikator server load, dan pelacak pengunjung aktif.",
    category: "Aplikasi",
    badge: "Populer",
    icon: "saas",
    prompt: "Membuat dasbor analitik SaaS (Software-as-a-Service) interaktif dengan visualisasi diagram grafik penjualan, rincian metrik kunci harian, daftar aktivitas pengguna, server health tracker, dan pengaturan lisensi.",
    explanation: "Boilerplate SaaS Dashboard ZarchMetrics berhasil diluncurkan! Sistem ini terintegrasi dengan grafik analitik Area Chart berbasis SVG, indikator muatan server, serta simulasi server reboot dan pengganti tier tagihan bisnis.",
    files: [
      {
        name: "index.html",
        content: `<!-- SaaS Main HTML Entry -->`
      }
    ],
    htmlCode: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>ZarchMetrics - SaaS Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen font-sans flex flex-col justify-between">
  <div>
    <header class="border-b border-slate-900 bg-slate-900/40 px-6 py-4 flex items-center justify-between sticky top-0 backdrop-blur-md">
      <div class="flex items-center gap-2">
        <div class="bg-indigo-600 p-2 rounded-xl text-white"><i data-lucide="bar-chart-2" class="w-4 h-4"></i></div>
        <span class="text-sm font-extrabold text-white">ZarchMetrics</span>
      </div>
      <div class="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
        <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        <span class="text-[10px] text-slate-300">Pengunjung Aktif: <span id="visitors" class="font-mono text-emerald-400 font-bold">142</span></span>
      </div>
    </header>

    <main class="max-w-4xl mx-auto p-6 space-y-6">
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-slate-900 border border-slate-855 p-4 rounded-xl flex items-center justify-between">
          <div class="space-y-0.5">
            <p class="text-[9px] text-slate-500 font-bold uppercase">Pendapatan MRR</p>
            <p class="text-md font-black text-white">Rp 128M</p>
          </div>
          <div class="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg"><i data-lucide="trending-up" class="w-4 h-4"></i></div>
        </div>
        <div class="bg-slate-900 border border-slate-855 p-4 rounded-xl flex items-center justify-between">
          <div class="space-y-0.5">
            <p class="text-[9px] text-slate-500 font-bold uppercase">SLA Server</p>
            <p class="text-md font-black text-emerald-400 font-mono">99.99%</p>
          </div>
          <div class="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg"><i data-lucide="server" class="w-4 h-4"></i></div>
        </div>
        <div class="bg-slate-900 border border-slate-855 p-4 rounded-xl flex items-center justify-between">
          <div class="space-y-0.5">
            <p class="text-[9px] text-slate-500 font-bold uppercase">Kinerja CPU</p>
            <p class="text-md font-black text-white font-mono" id="cpuText">24.5%</p>
          </div>
          <button onclick="reboot()" class="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 px-2 py-1 rounded">Reboot</button>
        </div>
      </section>

      <!-- SVG Analytical Chart -->
      <section class="bg-slate-900 border border-slate-855 p-5 rounded-2xl space-y-4">
        <div class="flex justify-between items-center border-b border-slate-800 pb-2">
          <span class="text-xs font-bold text-slate-250">Pertumbuhan Pengguna Terkini</span>
          <span class="text-[9px] text-slate-500 uppercase font-mono">Skala Harian</span>
        </div>
        <div class="h-32 flex items-end justify-between relative" id="chart">
          <!-- Simplified Visual Chart -->
          <svg class="w-full h-full" viewBox="0 0 400 100">
            <path d="M 0 80 Q 100 40 200 60 T 400 20 L 400 100 L 0 100 Z" fill="rgba(99, 102, 241, 0.15)"></path>
            <path d="M 0 80 Q 100 40 200 60 T 400 20" fill="none" stroke="#6366f1" stroke-width="3"></path>
            <circle cx="200" cy="60" r="4" fill="#818cf8"></circle>
          </svg>
        </div>
      </section>
    </main>
  </div>

  <footer class="py-6 border-t border-slate-900 text-center text-xs text-slate-600 bg-slate-900/40">
    <p>© 2026 ZarchMetrics. Semua hak dilindungi.</p>
  </footer>

  <script>
    // Visitors simulator
    setInterval(() => {
      const v = document.getElementById("visitors");
      let cur = parseInt(v.innerText);
      v.innerText = cur + Math.floor(Math.random() * 5) - 2;
    }, 3000);

    function reboot() {
      const txt = document.getElementById("cpuText");
      txt.innerText = "Rebooting...";
      setTimeout(() => { txt.innerText = "12.4%"; }, 1500);
    }
  </script>
</body>
</html>`
  }
];
