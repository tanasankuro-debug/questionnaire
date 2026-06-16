// storage.js — จัดการข้อมูลแบบสอบถามใน localStorage

const STORAGE_KEY = 'heatsafe_responses';

function getAllResponses() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveResponse(response) {
  const responses = getAllResponses();
  response.id = Date.now();
  response.submittedAt = new Date().toISOString();
  responses.push(response);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
  return response.id;
}

function clearAllResponses() {
  localStorage.removeItem(STORAGE_KEY);
}

function getStats() {
  const responses = getAllResponses();
  const total = responses.length;
  if (total === 0) return null;

  // เพศ
  const gender = { male: 0, female: 0, other: 0 };
  // อายุ
  const age = { lt15: 0, a15_20: 0, a21_40: 0, a41_60: 0, gt60: 0 };
  // สถานภาพ
  const status = { student: 0, teacher: 0, parent: 0, public: 0, other: 0 };
  // เคยใช้
  const hasUsed = { yes: 0, no: 0 };
  // ช่องทางเข้าถึง
  const channel = { line: 0, qr: 0, link: 0, referral: 0, other: 0 };

  // ค่าเฉลี่ยแต่ละตอน
  const sectionSums = { s2: [], s3: [], s4: [], s5: [], s6: [] };
  const sectionCounts = { s2: 5, s3: 6, s4: 6, s5: 5, s6: 5 };

  // เริ่มต้น array ผลรวม
  sectionSums.s2 = Array(5).fill(0);
  sectionSums.s3 = Array(6).fill(0);
  sectionSums.s4 = Array(6).fill(0);
  sectionSums.s5 = Array(5).fill(0);
  sectionSums.s6 = Array(5).fill(0);

  // คะแนนรวมทุกตอน per response
  const overallScores = [];

  responses.forEach(r => {
    // section1
    if (r.section1) {
      if (r.section1.gender) gender[r.section1.gender] = (gender[r.section1.gender] || 0) + 1;
      if (r.section1.ageGroup) age[r.section1.ageGroup] = (age[r.section1.ageGroup] || 0) + 1;
      if (r.section1.status) status[r.section1.status] = (status[r.section1.status] || 0) + 1;
      if (r.section1.hasUsed !== undefined) r.section1.hasUsed ? hasUsed.yes++ : hasUsed.no++;
      if (r.section1.accessChannel) channel[r.section1.accessChannel] = (channel[r.section1.accessChannel] || 0) + 1;
    }

    // sections 2–6
    let totalScore = 0;
    let totalItems = 0;

    ['s2', 's3', 's4', 's5', 's6'].forEach(key => {
      const secKey = 'section' + key[1];
      const arr = r[secKey];
      if (Array.isArray(arr)) {
        arr.forEach((val, i) => {
          sectionSums[key][i] += Number(val) || 0;
          totalScore += Number(val) || 0;
          totalItems++;
        });
      }
    });

    if (totalItems > 0) overallScores.push(totalScore / totalItems);
  });

  // คำนวณค่าเฉลี่ยแต่ละข้อ
  const sectionAvg = {};
  ['s2', 's3', 's4', 's5', 's6'].forEach(key => {
    sectionAvg[key] = sectionSums[key].map(s => total > 0 ? +(s / total).toFixed(2) : 0);
  });

  // ค่าเฉลี่ยรายตอน (mean of items)
  const sectionMean = {};
  ['s2', 's3', 's4', 's5', 's6'].forEach(key => {
    const avg = sectionAvg[key];
    sectionMean[key] = avg.length > 0 ? +(avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(2) : 0;
  });

  const overallMean = overallScores.length > 0
    ? +(overallScores.reduce((a, b) => a + b, 0) / overallScores.length).toFixed(2)
    : 0;

  return {
    total,
    gender,
    age,
    status,
    hasUsed,
    channel,
    sectionAvg,
    sectionMean,
    overallMean,
    responses
  };
}
