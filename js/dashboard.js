// dashboard.js — กราฟและสถิติเรียลไทม์

let charts = {};

function renderDashboard() {
  const stats = getStats();

  updateSummaryCards(stats);

  if (!stats) {
    document.getElementById('noDataMsg').style.display = 'flex';
    document.getElementById('chartsSection').style.display = 'none';
    return;
  }

  document.getElementById('noDataMsg').style.display = 'none';
  document.getElementById('chartsSection').style.display = 'block';

  renderGenderChart(stats);
  renderAgeChart(stats);
  renderStatusChart(stats);
  renderChannelChart(stats);
  renderHasUsedChart(stats);
  renderSectionMeanChart(stats);
  renderSectionDetailCharts(stats);
  renderOverallGauge(stats);
  renderRecentTable(stats);
}

function updateSummaryCards(stats) {
  document.getElementById('totalCount').textContent = stats ? stats.total : 0;
  document.getElementById('overallMean').textContent = stats ? stats.overallMean + ' / 5.00' : '—';
  document.getElementById('lastUpdated').textContent = stats ? new Date().toLocaleTimeString('th-TH') : '—';

  // คะแนนสูงสุด/ต่ำสุดตอน
  if (stats) {
    const means = [
      { label: 'ด้านการใช้งาน', val: stats.sectionMean.s2 },
      { label: 'ด้านแผนที่', val: stats.sectionMean.s3 },
      { label: 'ด้านความรู้', val: stats.sectionMean.s4 },
      { label: 'LINE OA', val: stats.sectionMean.s5 },
      { label: 'ภาพรวม', val: stats.sectionMean.s6 }
    ];
    const best = means.reduce((a, b) => a.val >= b.val ? a : b);
    document.getElementById('bestSection').textContent = `${best.label} (${best.val})`;
  }
}

function destroyChart(id) {
  if (charts[id]) {
    charts[id].destroy();
    delete charts[id];
  }
}

// ---- กราฟเพศ ----
function renderGenderChart(stats) {
  destroyChart('gender');
  const ctx = document.getElementById('genderChart').getContext('2d');
  const d = stats.gender;
  charts.gender = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['ชาย', 'หญิง', 'ไม่ระบุ'],
      datasets: [{
        data: [d.male, d.female, d.other],
        backgroundColor: ['#3b82f6', '#f472b6', '#94a3b8'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#e2e8f0', font: { family: 'Sarabun' } } }
      }
    }
  });
}

// ---- กราฟอายุ ----
function renderAgeChart(stats) {
  destroyChart('age');
  const ctx = document.getElementById('ageChart').getContext('2d');
  const d = stats.age;
  charts.age = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['< 15 ปี', '15–20 ปี', '21–40 ปี', '41–60 ปี', '> 60 ปี'],
      datasets: [{
        label: 'จำนวน (คน)',
        data: [d.lt15, d.a15_20, d.a21_40, d.a41_60, d.gt60],
        backgroundColor: ['#fbbf24', '#f97316', '#ef4444', '#dc2626', '#991b1b'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: '#cbd5e1', stepSize: 1 },
          grid: { color: 'rgba(255,255,255,0.05)' }
        },
        x: {
          ticks: { color: '#cbd5e1', font: { family: 'Sarabun' } },
          grid: { display: false }
        }
      }
    }
  });
}

// ---- กราฟสถานภาพ ----
function renderStatusChart(stats) {
  destroyChart('status');
  const ctx = document.getElementById('statusChart').getContext('2d');
  const d = stats.status;
  charts.status = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['นักเรียน', 'ครู/บุคลากร', 'ผู้ปกครอง', 'ประชาชน', 'อื่นๆ'],
      datasets: [{
        data: [d.student, d.teacher, d.parent, d.public, d.other],
        backgroundColor: ['#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#94a3b8'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#e2e8f0', font: { family: 'Sarabun' } } }
      }
    }
  });
}

// ---- กราฟช่องทางเข้าถึง ----
function renderChannelChart(stats) {
  destroyChart('channel');
  const ctx = document.getElementById('channelChart').getContext('2d');
  const d = stats.channel;
  charts.channel = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['LINE OA', 'QR Code', 'ลิงก์', 'แนะนำ', 'อื่นๆ'],
      datasets: [{
        label: 'จำนวน (คน)',
        data: [d.line, d.qr, d.link, d.referral, d.other],
        backgroundColor: '#22c55e',
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { color: '#cbd5e1', stepSize: 1 },
          grid: { color: 'rgba(255,255,255,0.05)' }
        },
        y: {
          ticks: { color: '#cbd5e1', font: { family: 'Sarabun' } },
          grid: { display: false }
        }
      }
    }
  });
}

// ---- กราฟเคยใช้/ยังไม่เคย ----
function renderHasUsedChart(stats) {
  destroyChart('hasUsed');
  const ctx = document.getElementById('hasUsedChart').getContext('2d');
  const d = stats.hasUsed;
  charts.hasUsed = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['เคยใช้', 'ยังไม่เคย'],
      datasets: [{
        data: [d.yes, d.no],
        backgroundColor: ['#f97316', '#374151'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#e2e8f0', font: { family: 'Sarabun' } } }
      }
    }
  });
}

// ---- กราฟค่าเฉลี่ยรายตอน ----
function renderSectionMeanChart(stats) {
  destroyChart('sectionMean');
  const ctx = document.getElementById('sectionMeanChart').getContext('2d');
  charts.sectionMean = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['ด้านการใช้งาน', 'ด้านแผนที่', 'ด้านความรู้', 'LINE OA', 'ภาพรวม'],
      datasets: [{
        label: 'ค่าเฉลี่ย',
        data: [
          stats.sectionMean.s2,
          stats.sectionMean.s3,
          stats.sectionMean.s4,
          stats.sectionMean.s5,
          stats.sectionMean.s6
        ],
        backgroundColor: 'rgba(251, 146, 60, 0.25)',
        borderColor: '#fb923c',
        pointBackgroundColor: '#fb923c',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      scales: {
        r: {
          min: 0, max: 5,
          ticks: { stepSize: 1, color: '#94a3b8', backdropColor: 'transparent' },
          grid: { color: 'rgba(255,255,255,0.08)' },
          pointLabels: { color: '#e2e8f0', font: { family: 'Sarabun', size: 12 } },
          angleLines: { color: 'rgba(255,255,255,0.08)' }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// ---- กราฟรายข้อแต่ละตอน ----
const sectionConfig = {
  s2: {
    title: 'ตอนที่ 2 — ด้านการใช้งานเว็บแอป',
    color: '#60a5fa',
    labels: [
      'ใช้งานง่าย',
      'เมนูเข้าใจง่าย',
      'จัดวางข้อมูล',
      'รองรับมือถือ',
      'ความเร็ว'
    ]
  },
  s3: {
    title: 'ตอนที่ 3 — ด้านข้อมูลแจ้งเตือนและแผนที่',
    color: '#f97316',
    labels: [
      'พื้นที่เสี่ยงความร้อน',
      'น้ำท่วมและฝุ่น',
      'แผนที่ดิจิทัล',
      'สีและสัญลักษณ์',
      'รับรู้สถานการณ์',
      'วางแผนหลีกเลี่ยง'
    ]
  },
  s4: {
    title: 'ตอนที่ 4 — ด้านความรู้และการรับมือ',
    color: '#34d399',
    labels: [
      'เกาะความร้อนเมือง',
      'น้ำท่วมและฝุ่น',
      'คำแนะนำเฝ้าระวัง',
      'คำแนะนำรับมือ',
      'แนวทางป้องกัน',
      'ข้อมูลหน่วยงาน'
    ]
  },
  s5: {
    title: 'ตอนที่ 5 — ความพึงพอใจต่อ LINE OA',
    color: '#22c55e',
    labels: [
      'เข้าถึงเว็บแอป',
      'เหมาะสมเป็นสื่อกลาง',
      'เชื่อมโยงแผนที่/สื่อ',
      'รับข้อมูลรวดเร็ว',
      'พึงพอใจโดยรวม LINE OA'
    ]
  },
  s6: {
    title: 'ตอนที่ 6 — ความพึงพอใจโดยรวม',
    color: '#a78bfa',
    labels: [
      'ประโยชน์ต่อประชาชน',
      'เหมาะกับโรงเรียน/ชุมชน',
      'ตระหนักปัญหา',
      'ต้องการพัฒนาต่อ',
      'พึงพอใจโดยรวม'
    ]
  }
};

function renderSectionDetailCharts(stats) {
  Object.keys(sectionConfig).forEach(key => {
    const cfg = sectionConfig[key];
    const canvasId = `detail_${key}`;
    destroyChart(canvasId);

    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    charts[canvasId] = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: cfg.labels,
        datasets: [{
          label: 'ค่าเฉลี่ย',
          data: stats.sectionAvg[key],
          backgroundColor: cfg.color + 'bb',
          borderColor: cfg.color,
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => `ค่าเฉลี่ย: ${ctx.parsed.y.toFixed(2)}`
            }
          }
        },
        scales: {
          y: {
            min: 0, max: 5,
            ticks: { color: '#cbd5e1', stepSize: 1 },
            grid: { color: 'rgba(255,255,255,0.05)' }
          },
          x: {
            ticks: {
              color: '#cbd5e1',
              font: { family: 'Sarabun', size: 11 },
              maxRotation: 30
            },
            grid: { display: false }
          }
        }
      }
    });
  });
}

// ---- ตารางข้อมูลล่าสุด ----
function renderRecentTable(stats) {
  const tbody = document.getElementById('recentTableBody');
  tbody.innerHTML = '';
  const recent = stats.responses.slice(-10).reverse();

  recent.forEach((r, i) => {
    const genderMap = { male: 'ชาย', female: 'หญิง', other: 'ไม่ระบุ' };
    const ageMap = { lt15: '< 15', a15_20: '15–20', a21_40: '21–40', a41_60: '41–60', gt60: '> 60' };
    const statusMap = { student: 'นักเรียน', teacher: 'ครู', parent: 'ผู้ปกครอง', public: 'ประชาชน', other: 'อื่นๆ' };

    const s1 = r.section1 || {};
    const means = ['s2', 's3', 's4', 's5', 's6'].map(k => {
      const sec = r['section' + k[1]];
      if (!Array.isArray(sec) || sec.length === 0) return '—';
      return (sec.reduce((a, b) => a + b, 0) / sec.length).toFixed(1);
    });

    const overall = means.filter(m => m !== '—').length > 0
      ? (means.filter(m => m !== '—').map(Number).reduce((a, b) => a + b, 0) / means.filter(m => m !== '—').length).toFixed(2)
      : '—';

    const date = r.submittedAt ? new Date(r.submittedAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '—';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${stats.total - i}</td>
      <td>${genderMap[s1.gender] || '—'}</td>
      <td>${ageMap[s1.ageGroup] || '—'}</td>
      <td>${statusMap[s1.status] || '—'}</td>
      <td>${means[0]}</td>
      <td>${means[1]}</td>
      <td>${means[2]}</td>
      <td>${means[3]}</td>
      <td>${means[4]}</td>
      <td class="overall-score">${overall}</td>
      <td>${date}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ---- Overall gauge (แถบ) ----
function renderOverallGauge(stats) {
  const pct = ((stats.overallMean / 5) * 100).toFixed(1);
  const bar = document.getElementById('overallGaugeBar');
  const label = document.getElementById('overallGaugeLabel');
  if (bar) {
    bar.style.width = pct + '%';
    const color = stats.overallMean >= 4 ? '#22c55e' : stats.overallMean >= 3 ? '#f59e0b' : '#ef4444';
    bar.style.background = color;
  }
  if (label) {
    const level = stats.overallMean >= 4.5 ? 'มากที่สุด'
      : stats.overallMean >= 3.5 ? 'มาก'
      : stats.overallMean >= 2.5 ? 'ปานกลาง'
      : stats.overallMean >= 1.5 ? 'น้อย' : 'น้อยที่สุด';
    label.textContent = `${stats.overallMean} / 5.00 — ระดับ${level}`;
  }
}

// ---- ปุ่ม Clear ----
document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();

  document.getElementById('refreshBtn').addEventListener('click', () => {
    renderDashboard();
  });

  document.getElementById('clearBtn').addEventListener('click', () => {
    if (confirm('ยืนยันการลบข้อมูลทั้งหมด? การกระทำนี้ไม่สามารถย้อนกลับได้')) {
      clearAllResponses();
      renderDashboard();
    }
  });

  // auto refresh ทุก 10 วินาที
  setInterval(() => {
    renderDashboard();
  }, 10000);
});
