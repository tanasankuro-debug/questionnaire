// survey.js — ตรรกะการทำงานของแบบสอบถาม

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('surveyForm');
  const steps = Array.from(document.querySelectorAll('.step'));
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const successModal = document.getElementById('successModal');

  let currentStep = 0;
  const totalSteps = steps.length;

  function showStep(index) {
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === index);
    });
    const pct = Math.round(((index + 1) / totalSteps) * 100);
    progressBar.style.width = pct + '%';
    progressText.textContent = `ตอนที่ ${index + 1} / ${totalSteps}`;

    prevBtn.style.display = index === 0 ? 'none' : 'inline-flex';
    nextBtn.style.display = index === totalSteps - 1 ? 'none' : 'inline-flex';
    submitBtn.style.display = index === totalSteps - 1 ? 'inline-flex' : 'none';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validateStep(index) {
    const step = steps[index];

    // ตอนที่ 1 — radio groups
    if (index === 0) {
      const groups = ['gender', 'ageGroup', 'status', 'hasUsed', 'accessChannel'];
      for (const name of groups) {
        const checked = step.querySelector(`input[name="${name}"]:checked`);
        if (!checked) {
          showError(step, name);
          return false;
        }
      }
    }

    // ตอนที่ 2–6 — Likert scale (radio)
    if (index >= 1 && index <= 5) {
      const rows = step.querySelectorAll('.likert-row');
      for (const row of rows) {
        const name = row.dataset.name;
        const checked = row.querySelector(`input[name="${name}"]:checked`);
        if (!checked) {
          showError(row, name);
          row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return false;
        }
      }
    }

    clearErrors(step);
    return true;
  }

  function showError(container, name) {
    clearErrors(container);
    const err = document.createElement('p');
    err.className = 'error-msg';
    err.textContent = 'กรุณาเลือกคำตอบก่อนดำเนินการต่อ';
    err.setAttribute('data-error', name);

    const target = document.querySelector(`[name="${name}"]`);
    if (target) {
      const parent = target.closest('.radio-group, .likert-options') || target.parentElement;
      parent.parentElement.insertBefore(err, parent.nextSibling);
    }
  }

  function clearErrors(container) {
    container.querySelectorAll('.error-msg').forEach(e => e.remove());
  }

  nextBtn.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    currentStep++;
    showStep(currentStep);
  });

  prevBtn.addEventListener('click', () => {
    currentStep--;
    showStep(currentStep);
  });

  // ล้าง error เมื่อผู้ใช้เลือก
  form.addEventListener('change', (e) => {
    if (e.target.type === 'radio') {
      const err = document.querySelector(`[data-error="${e.target.name}"]`);
      if (err) err.remove();
    }
  });

  submitBtn.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    const data = collectFormData();
    const id = saveResponse(data);
    showSuccessModal(id);
  });

  document.getElementById('newSurveyBtn').addEventListener('click', () => {
    successModal.classList.remove('show');
    form.reset();
    currentStep = 0;
    showStep(0);
  });

  document.getElementById('dashboardBtn').addEventListener('click', () => {
    window.location.href = 'dashboard.html';
  });

  function collectFormData() {
    const fd = new FormData(form);

    // Section 1
    const section1 = {
      gender: fd.get('gender'),
      ageGroup: fd.get('ageGroup'),
      status: fd.get('status'),
      statusOther: fd.get('statusOther') || '',
      hasUsed: fd.get('hasUsed') === 'yes',
      accessChannel: fd.get('accessChannel'),
      accessChannelOther: fd.get('accessChannelOther') || ''
    };

    // Sections 2–6 (Likert arrays)
    function getLikertSection(prefix, count) {
      return Array.from({ length: count }, (_, i) => Number(fd.get(`${prefix}_${i + 1}`)) || 0);
    }

    const section2 = getLikertSection('s2', 5);
    const section3 = getLikertSection('s3', 6);
    const section4 = getLikertSection('s4', 6);
    const section5 = getLikertSection('s5', 5);
    const section6 = getLikertSection('s6', 5);

    // Section 7
    const section7 = {
      strengths: fd.get('strengths') || '',
      improvements: fd.get('improvements') || '',
      features: fd.get('features') || '',
      otherSuggestions: fd.get('otherSuggestions') || ''
    };

    return { section1, section2, section3, section4, section5, section6, section7 };
  }

  function showSuccessModal(id) {
    document.getElementById('responseId').textContent = '#' + id.toString().slice(-6);
    successModal.classList.add('show');
  }

  // init
  showStep(0);
});
