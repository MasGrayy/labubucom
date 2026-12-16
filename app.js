// labubucom Portfolio Interactive Logic (Fixed Cost Simulator & Enhanced UX)

document.addEventListener('DOMContentLoaded', () => {
  // 1. Theme Toggle (Dark / Light Mode)
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  const savedTheme = localStorage.getItem('labubucom_theme');
  if (savedTheme === 'light') {
    htmlEl.classList.remove('dark');
  } else {
    htmlEl.classList.add('dark');
  }

  themeToggle?.addEventListener('click', () => {
    htmlEl.classList.toggle('dark');
    const isDark = htmlEl.classList.contains('dark');
    localStorage.setItem('labubucom_theme', isDark ? 'dark' : 'light');
  });

  // 2. Mobile Navigation Menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  mobileMenuBtn?.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  mobileMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
  });

  // 3. Portfolio Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active', 'bg-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
        b.classList.add('bg-slate-200/70', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      });

      btn.classList.add('active', 'bg-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
      btn.classList.remove('bg-slate-200/70', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');

      const category = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // 4. FIXED & UPGRADED COST SIMULATOR
  const projectTypeInputs = document.querySelectorAll('input[name="projectType"]');
  const extraPagesRange = document.getElementById('extraPagesRange');
  const extraPagesCount = document.getElementById('extraPagesCount');
  const addonCheckboxes = document.querySelectorAll('.addon-checkbox');
  const expressToggle = document.getElementById('expressToggle');
  const resetSimulatorBtn = document.getElementById('resetSimulatorBtn');

  // Summary Elements
  const summaryPackageName = document.getElementById('summaryPackageName');
  const summaryBasePrice = document.getElementById('summaryBasePrice');
  const summaryPagesNum = document.getElementById('summaryPagesNum');
  const summaryPagesPrice = document.getElementById('summaryPagesPrice');
  const summaryAddonsNum = document.getElementById('summaryAddonsNum');
  const summaryAddonsPrice = document.getElementById('summaryAddonsPrice');
  const summaryExpressRow = document.getElementById('summaryExpressRow');
  const summaryExpressPrice = document.getElementById('summaryExpressPrice');
  const totalEstimatedPrice = document.getElementById('totalEstimatedPrice');
  const estimatedDaysBadge = document.getElementById('estimatedDaysBadge');

  const PRICE_PER_EXTRA_PAGE = 150000;

  function formatRupiah(angka) {
    const cleanNumber = Number.isFinite(angka) ? Math.round(angka) : 0;
    return 'Rp ' + cleanNumber.toLocaleString('id-ID');
  }

  let currentEstimateSummary = '';

  function calculateSimulation() {
    // Get selected project type safely
    const selectedType = document.querySelector('input[name="projectType"]:checked') || projectTypeInputs[0];
    const basePrice = parseInt(selectedType.value, 10) || 0;
    const baseDays = parseInt(selectedType.getAttribute('data-days'), 10) || 3;
    const packageLabel = selectedType.getAttribute('data-label') || 'Landing Page';

    // Extra pages calculation
    const extraPages = parseInt(extraPagesRange.value, 10) || 0;
    extraPagesCount.textContent = extraPages;
    const extraPagesTotal = extraPages * PRICE_PER_EXTRA_PAGE;
    const extraPagesDays = Math.ceil(extraPages / 3);

    // Add-ons calculation
    let addonsTotal = 0;
    let addonsCount = 0;
    let addonsDays = 0;
    const selectedAddonNames = [];

    addonCheckboxes.forEach(cb => {
      if (cb.checked) {
        const val = parseInt(cb.value, 10) || 0;
        const d = parseInt(cb.getAttribute('data-days'), 10) || 0;
        addonsTotal += val;
        addonsDays += d;
        addonsCount++;
        selectedAddonNames.push(cb.getAttribute('data-name'));
      }
    });

    // Subtotal before express multiplier
    const subtotal = basePrice + extraPagesTotal + addonsTotal;

    // Express calculation (+25% surcharge, -40% days)
    const isExpress = Boolean(expressToggle.checked);
    const expressFee = isExpress ? Math.round(subtotal * 0.25) : 0;
    const grandTotal = subtotal + expressFee;

    let totalDays = baseDays + extraPagesDays + addonsDays;
    if (isExpress) {
      totalDays = Math.max(2, Math.ceil(totalDays * 0.6));
    }

    // Update UI cleanly
    summaryPackageName.textContent = packageLabel;
    summaryBasePrice.textContent = formatRupiah(basePrice);
    summaryPagesNum.textContent = extraPages;
    summaryPagesPrice.textContent = formatRupiah(extraPagesTotal);
    summaryAddonsNum.textContent = addonsCount;
    summaryAddonsPrice.textContent = formatRupiah(addonsTotal);

    if (isExpress) {
      summaryExpressRow.classList.remove('hidden');
      summaryExpressPrice.textContent = formatRupiah(expressFee);
    } else {
      summaryExpressRow.classList.add('hidden');
      summaryExpressPrice.textContent = 'Rp 0';
    }

    totalEstimatedPrice.textContent = formatRupiah(grandTotal);
    estimatedDaysBadge.textContent = `Est. ${totalDays} Hari Kerja`;

    // Build formatted summary text for contact form / clipboard
    currentEstimateSummary = [
      `Paket Utama: ${packageLabel} (${formatRupiah(basePrice)})`,
      `Halaman Tambahan: ${extraPages} halaman (${formatRupiah(extraPagesTotal)})`,
      `Fitur Tambahan: ${selectedAddonNames.length ? selectedAddonNames.join(', ') : 'Tidak ada'} (${formatRupiah(addonsTotal)})`,
      `Mode Prioritas Express: ${isExpress ? 'Ya (+25%)' : 'Standar'}`,
      `Estimasi Durasi: ${totalDays} Hari Kerja`,
      `Total Estimasi Biaya: ${formatRupiah(grandTotal)}`
    ].join('\n');
  }

  // Bind listeners cleanly
  projectTypeInputs.forEach(radio => radio.addEventListener('change', calculateSimulation));
  extraPagesRange?.addEventListener('input', calculateSimulation);
  addonCheckboxes.forEach(cb => cb.addEventListener('change', calculateSimulation));
  expressToggle?.addEventListener('change', calculateSimulation);

  resetSimulatorBtn?.addEventListener('click', () => {
    projectTypeInputs[0].checked = true;
    extraPagesRange.value = 0;
    addonCheckboxes.forEach(cb => { cb.checked = false; });
    expressToggle.checked = false;
    calculateSimulation();
    showToast('Simulasi biaya berhasil di-reset ke pengaturan awal.');
  });

  // Apply simulation result into Contact Form
  document.getElementById('applyToContactBtn')?.addEventListener('click', () => {
    const selectedType = document.querySelector('input[name="projectType"]:checked');
    const packageLabel = selectedType ? selectedType.getAttribute('data-label') : 'Website';
    const subjectField = document.getElementById('projectSubject');
    const detailsField = document.getElementById('projectDetails');

    subjectField.value = `Penawaran Proyek ${packageLabel} — labubucom`;
    detailsField.value = `Halo tim labubucom, saya ingin berkonsultasi dengan rincian simulasi berikut:\n\n${currentEstimateSummary}\n\nCatatan tambahan: `;

    document.getElementById('kontak').scrollIntoView({ behavior: 'smooth' });
    showToast('Rincian simulasi disalin ke formulir kontak!');
  });

  // Copy estimate to clipboard
  document.getElementById('copyEstimateBtn')?.addEventListener('click', () => {
    navigator.clipboard.writeText(`Estimasi Proyek Web — labubucom\n${currentEstimateSummary}`).then(() => {
      showToast('Rincian estimasi berhasil disalin ke clipboard!');
    });
  });

  // Copy Studio Email
  document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
    const email = document.getElementById('studioEmail').textContent;
    navigator.clipboard.writeText(email).then(() => {
      showToast(`Email ${email} berhasil disalin!`);
    });
  });

  // Contact Form Submission
  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    showToast(`Terima kasih ${name}! Permintaan penawaran Anda telah dicatat.`);
    e.target.reset();
  });

  // Run initial calculation on load
  calculateSimulation();
});

// 5. Multi-Device Live Preview Modal Controls (Global Scope for Inline Handlers)
function openPreviewModal(url, title) {
  const modal = document.getElementById('previewModal');
  const iframe = document.getElementById('previewIframe');
  const modalTitle = document.getElementById('modalTitle');
  const modalUrlText = document.getElementById('modalUrlText');
  const modalExternalLink = document.getElementById('modalExternalLink');

  modalTitle.textContent = title;
  modalUrlText.textContent = url;
  modalExternalLink.href = url;
  iframe.src = url;

  setPreviewViewport('100%');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closePreviewModal() {
  const modal = document.getElementById('previewModal');
  const iframe = document.getElementById('previewIframe');
  modal.classList.add('hidden');
  iframe.src = 'about:blank';
  document.body.style.overflow = '';
}

function setPreviewViewport(widthValue) {
  const wrapper = document.getElementById('iframeWrapper');
  wrapper.style.maxWidth = widthValue;

  document.querySelectorAll('.viewport-btn').forEach(btn => {
    btn.classList.remove('active', 'bg-brand-500', 'text-white');
    btn.classList.add('text-slate-400');
  });

  const activeLabel = widthValue === '100%' ? 'Desktop' : widthValue === '768px' ? 'Tablet' : 'Mobile';
  document.querySelectorAll('.viewport-btn').forEach(btn => {
    if (btn.textContent.trim() === activeLabel) {
      btn.classList.add('active', 'bg-brand-500', 'text-white');
      btn.classList.remove('text-slate-400');
    }
  });
}

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('previewModal');
    if (modal && !modal.classList.contains('hidden')) {
      closePreviewModal();
    }
  }
});

// Toast Helper
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  toastMessage.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}
