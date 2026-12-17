// ===== THEME TOGGLE =====
const html = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

const savedTheme = localStorage.getItem("theme") || "dark";
html.setAttribute("data-theme", savedTheme);
updateThemeIcon(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  if (themeIcon) {
    themeIcon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
}

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  if (navbar) {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
  }
});

// ===== HAMBURGER =====
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
if (hamburger && mobileMenu) {
  hamburger.addEventListener("click", () => {
    mobileMenu.classList.toggle("open");
  });
  mobileMenu.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => mobileMenu.classList.remove("open"));
  });
}

// ===== LIGHTBOX (TOMBOL X) FIX =====
const lightbox = document.getElementById("lightbox");
const lightboxClose = document.getElementById("lightboxClose");
if (lightboxClose && lightbox) {
  lightboxClose.addEventListener("click", () => {
    lightbox.classList.add("hidden");
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.classList.add("hidden");
    }
  });
}

// ===== GALLERY TABS (hanya tombol di dalam #gallery) =====
document.querySelectorAll("#gallery .tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#gallery .tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    if (window.firebaseFetchGallery) {
      window.firebaseFetchGallery(btn.dataset.tab);
    }
  });
});

// ===== LOGIKA UPLOAD FOTO (BASE64) =====
const uploadBtn = document.getElementById("uploadBtn");
if (uploadBtn) {
  uploadBtn.addEventListener("click", async () => {
    const category = document.getElementById("uploadCategory").value;
    const title = document.getElementById("uploadTitle").value.trim();
    const fileInput = document.getElementById("uploadFile");
    const msg = document.getElementById("uploadMsg");

    if (!title || !fileInput.files[0]) {
      msg.textContent = "Judul dan File Foto wajib diisi!";
      msg.style.color = "#ff4a4a";
      msg.classList.remove("hidden");
      return;
    }

    const file = fileInput.files[0];
    
    if (file.size > 1500000) {
      msg.textContent = "Ukuran file terlalu besar! Maksimal 1.5 MB.";
      msg.style.color = "#ff4a4a";
      msg.classList.remove("hidden");
      return;
    }

    msg.textContent = "Sedang memproses gambar...";
    msg.style.color = "#ffcc00";
    msg.classList.remove("hidden");

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Url = reader.result;

      try {
        if (typeof window.firebaseAddGallery === "function") {
          await window.firebaseAddGallery(category, title, base64Url);
          
          msg.textContent = "✓ Foto berhasil ditambahkan!";
          msg.style.color = "#00ffcc";

          document.getElementById("uploadTitle").value = "";
          fileInput.value = ""; 
          
          setTimeout(() => msg.classList.add("hidden"), 3000);
        } else {
          throw new Error("Firebase belum terdefinisi");
        }
      } catch (err) {
        console.error(err);
        msg.textContent = "Gagal menyimpan. Cek Console.";
        msg.style.color = "#ff4a4a";
      }
    };
    
    reader.onerror = () => {
      msg.textContent = "Gagal membaca file gambar.";
      msg.style.color = "#ff4a4a";
    };
  });
}

// ===== STAR RATING =====
const stars = document.querySelectorAll("#starRating span");
const ratingInput = document.getElementById("rating");
let selectedRating = 5;

stars.forEach(s => s.classList.add("active"));

stars.forEach(star => {
  star.addEventListener("mouseenter", () => {
    const val = Number(star.dataset.val);
    stars.forEach(s => s.classList.toggle("active", Number(s.dataset.val) <= val));
  });
  star.addEventListener("mouseleave", () => {
    stars.forEach(s => s.classList.toggle("active", Number(s.dataset.val) <= selectedRating));
  });
  star.addEventListener("click", () => {
    selectedRating = Number(star.dataset.val);
    if (ratingInput) ratingInput.value = selectedRating;
    stars.forEach(s => s.classList.toggle("active", Number(s.dataset.val) <= selectedRating));
  });
});

// ===== COMMENT FORM =====
const reviewForm = document.getElementById("reviewForm");
if (reviewForm) {
  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    const username = document.getElementById("name").value.trim();
    const rating = document.getElementById("rating").value;
    const review = document.getElementById("message").value.trim();

    if (!username || !review) return;

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...';

    try {
      if (typeof window.firebaseAddReview === "function") {
        await window.firebaseAddReview(username, rating, review);
        e.target.reset();
        selectedRating = 5;
        if (ratingInput) ratingInput.value = 5;
        stars.forEach(s => s.classList.add("active"));
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Terkirim!';
        setTimeout(() => {
          btn.innerHTML = 'Kirim <i class="fa-solid fa-paper-plane"></i>';
          btn.disabled = false;
        }, 2000);
      }
    } catch (err) {
      console.error(err);
      btn.innerHTML = 'Gagal. Coba lagi.';
      btn.disabled = false;
    }
  });
}

// ===== EXPERIENCE DATA (DIPISAH: JOB & PROJECT) =====
const jobs = [
  {
    company: "FIVESTAR TEKNOLOGI NUSANTARA",
    role: "NOC & SYSADMIN",
    period: "January 2027 – Present",
    desc: "Responsible for monitoring network infrastructure, server administration, and system reliability to ensure optimal operational performance. Executed proactive troubleshooting, network security maintenance, and managed core IT systems to support seamless enterprise connectivity.",
    tags: ["Network Operations", "SysAdmin", "Server Management", "Infrastructure Monitoring", "Troubleshooting"]
  },
  {
    company: "PT Techperkasa Solusindo",
    role: "NOC Staff",
    period: "August 2026 – December 2026",
    desc: "Responsible for monitoring network infrastructure to ensure optimal operational performance. Executed proactive troubleshooting and network maintenance to support stable enterprise connectivity.",
    tags: ["Network Operations", "Infrastructure Monitoring", "Troubleshooting"]
  },
  {
    company: "D~NET",
    role: "Fiber Technician (Project Based)",
    period: "April 2026 – July 2026",
    desc: "Responsible for fiber optic network installation and infrastructure deployment, focusing on FTTH (Fiber to the Home) rollouts. Managed ODP (Optical Distribution Pack) installations, optical core splicing, and executed prompt field troubleshooting to ensure optimal network connectivity.",
    tags: ["FTTH", "ODP Installation", "Fiber Optic", "Troubleshooting"]
  },
  {
    company: "MyArdiHome",
    role: "Network Engineer Intern",
    period: "November 2025 – January 2026",
    desc: "Practical implementation of medium- to advanced-scale network infrastructure. Assisted in network cable installation and jointing processes. Supported network administration tasks and connectivity management.",
    tags: ["Network Infrastructure", "Cable Installation", "Network Admin", "Connectivity"]
  },
  {
    company: "PT Kinarya Utama Teknik",
    role: "Telecommunications Intern",
    period: "August - October 2025",
    desc: "Learned fundamentals of BTS power systems and tower network infrastructure. Studied telecommunications provider network operations and tower connectivity. Gained understanding of provider infrastructure used in field operations.",
    tags: ["BTS", "Tower Network", "Telecommunications", "Power Systems"]
  },
  {
    company: "PT Inara Digital Telekomunikasi",
    role: "Network Intern",
    period: "July - December 2024",
    desc: "Observed and assisted in medium-scale network topology implementation. Deepened understanding of routing, switching, and network device management. Supported basic troubleshooting for network connectivity issues.",
    tags: ["Routing", "Switching", "Network Topology", "Troubleshooting"]
  }
];

const projects = [
  {
    company: "PT Insan Berkah Solusindo",
    role: "Interviewer — Network Engineer Staff",
    period: "October 2026",
    desc: "Served as an interviewer for Network Engineer Staff candidates, assessing their networking knowledge and technical readiness.",
    tags: ["Technical Interview", "Recruitment", "Network Engineering"]
  },
  {
    company: "IONIC 2026",
    role: "Assessor — Networking Competition",
    period: "September 2026",
    desc: "Served as an assessor for the Networking competition category at IONIC 2026, evaluating participants' networking skills.",
    tags: ["Assessor", "Networking", "Competition"]
  },
  {
    company: "OSIS E-Voting System (OSISTYMSTA)",
    role: "Fullstack & Server Deployment",
    period: "April 2026",
    desc: "Built and deployed a secure school e-voting system using Node.js and PostgreSQL. Managed Debian 13 server configuration and Nginx reverse proxy, implementing a real-time admin dashboard and strict one-vote-per-user validation.",
    tags: ["Node.js", "PostgreSQL", "Debian 13", "Nginx"]
  },
  {
    company: "Mall Area Surabaya",
    role: "Lead Project — FortiGate Firewall Migration",
    period: "June 2025",
    desc: "Led the network infrastructure transition and FortiGate firewall deployment in a mall environment. Handled cutover planning, firewall policy adjustments, connectivity verification, and post-migration troubleshooting.",
    tags: ["FortiGate", "Firewall Migration", "Network Security", "Troubleshooting"]
  },
  {
    company: "Server Infrastructure Jombang",
    role: "Network Security Assessment",
    period: "February 2026",
    desc: "Assisted in network security assessments by identifying vulnerabilities in network services. Conducted basic security testing on server access and supported post-assessment troubleshooting and verification procedures.",
    tags: ["Security Assessment", "Vulnerability Checking", "Server Access", "Testing"]
  },
  {
    company: "In-Net Internal Services",
    role: "Server Deployment — Payment, Storage & Streaming",
    period: "February 2026",
    desc: "Configured server infrastructure to deploy internal payment gateways, centralized storage, and media streaming services. Handled environment preparation, service integration, and post-deployment system monitoring.",
    tags: ["Server Deployment", "Storage System", "Streaming Service", "Integration"]
  }
];

// Fungsi Helper untuk merender data ke Timeline
function renderTimeline(dataArray, targetElementId) {
  const timelineContainer = document.getElementById(targetElementId);
  if (!timelineContainer) return;
  
  timelineContainer.innerHTML = ""; 
  
  dataArray.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "exp-card";
    card.style.animationDelay = `${i * 0.1}s`;
    card.innerHTML = `
      <div class="exp-dot">${i + 1}</div>
      <div class="exp-body">
        <div class="exp-meta">
          <span class="exp-company">${item.company}</span>
          <span class="exp-period">${item.period}</span>
        </div>
        <div class="exp-role">${item.role}</div>
        <p class="exp-desc">${item.desc}</p>
        <div class="exp-tags">${item.tags.map(t => `<span class="exp-tag">${t}</span>`).join("")}</div>
      </div>
    `;
    timelineContainer.appendChild(card);
  });
}

// ===== ADMIN PANEL OVERLAY INDEPENDENT =====
const ADMIN_PASSWORD = "18-Maret-2008";
const adminOverlay = document.getElementById("adminOverlay");
const adminClose = document.getElementById("adminClose");
const adminLogin = document.getElementById("adminLogin");
const adminDashboard = document.getElementById("adminDashboard");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminPass = document.getElementById("adminPass");
const loginError = document.getElementById("loginError");

if (adminClose) {
  adminClose.addEventListener("click", () => adminOverlay.classList.add("hidden"));
}

if (adminLoginBtn) {
  adminLoginBtn.addEventListener("click", () => {
    if (adminPass.value === ADMIN_PASSWORD) {
      adminLogin.classList.add("hidden");
      adminDashboard.classList.remove("hidden");
      loginError.classList.add("hidden");
      if (typeof window.firebaseFetchManage === "function") window.firebaseFetchManage(loadManageList);
    } else {
      loginError.classList.remove("hidden");
      adminPass.value = "";
    }
  });
}

if (adminPass) {
  adminPass.addEventListener("keydown", e => {
    if (e.key === "Enter") adminLoginBtn.click();
  });
}

document.querySelectorAll(".admin-tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".admin-tab-content").forEach(c => c.classList.add("hidden"));
    document.getElementById(`atab-${btn.dataset.atab}`).classList.remove("hidden");
    if (btn.dataset.atab === "manage" && typeof window.firebaseFetchManage === "function") {
      window.firebaseFetchManage(loadManageList);
    }
  });
});

function loadManageList(items) {
  const list = document.getElementById("manageList");
  if (!list) return;
  list.innerHTML = "";
  if (items.length === 0) {
    list.innerHTML = `<p style="color:var(--text3);font-size:.85rem;text-align:center;">Belum ada foto.</p>`;
    return;
  }
  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "manage-item";
    div.innerHTML = `
      <img src="${item.url}" alt="${item.title}" onerror="this.style.display='none'"/>
      <div class="manage-item-info">
        <p>${item.title}</p>
        <small>${item.category === "sertif" ? "Sertifikat" : "Project"}</small>
      </div>
      <button class="manage-item-del" title="Hapus"><i class="fa-solid fa-trash"></i></button>
    `;
    div.querySelector(".manage-item-del").addEventListener("click", async () => {
      if (!confirm(`Hapus foto "${item.title}"?`)) return;
      if (typeof window.firebaseDeleteGallery === "function") {
        await window.firebaseDeleteGallery(item.id);
      }
    });
    list.appendChild(div);
  });
}

// ===== INITIATE TIMELINE, ANIMATION & TABS ON LOAD =====
document.addEventListener("DOMContentLoaded", () => {
  // 1. Eksekusi Render Data Awal
  renderTimeline(jobs, "jobTimeline");
  renderTimeline(projects, "projectTimeline");

  // 2. LOGIKA SWITCHER TAB EXPERIENCE (hanya tombol di dalam .exp-tabs-container)
const expTabs = document.querySelectorAll(".exp-tabs-container .tab-btn");
expTabs.forEach(btn => {
  btn.addEventListener("click", () => {
    expTabs.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    document.querySelectorAll(".exp-tab-content").forEach(content => {
      content.classList.add("hidden");
    });

    const targetId = `${btn.dataset.exptab}Timeline`;
    const targetContent = document.getElementById(targetId);
    if (targetContent) {
      targetContent.classList.remove("hidden");
      targetContent.querySelectorAll(".exp-card").forEach(card => {
        card.style.animation = "none";
        setTimeout(() => { card.style.animation = ""; }, 10);
      });
    }
  });
});
  // 3. Global Intersection Observer untuk Animasi Scroll
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animation = "fadeUp 0.6s ease both";
        scrollObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".skill-card, .exp-card, .review-card").forEach(el => {
    if (el) scrollObserver.observe(el);
  });
});