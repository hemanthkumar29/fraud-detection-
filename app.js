/* ============================================
   QUANTUM RUSH — Application Logic
   ============================================ */

// ---- Navigation ----
function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
  });
  const target = document.getElementById(pageId);
  if (target) {
    // Small delay for animation
    setTimeout(() => {
      target.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);

    // Trigger core system logs if navigating there
    if (pageId === 'page-core') {
      setTimeout(runCoreSimulation, 600);
    }
  }
}

// ---- Quantum Background Particles ----
(function initQuantumBg() {
  const canvas = document.getElementById('quantum-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((w * h) / 18000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.5,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.4 + 0.1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    particles.forEach(p => {
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
})();


// ---- Mock CSV Data ----
const SAMPLE_DATA = [
  { transaction_id: 'TXN-10234', amount: 1250.00, transaction_type: 'purchase', merchant_category: 'electronics', device_type: 'mobile', location: 'mumbai', risk_score: 0.12 },
  { transaction_id: 'TXN-10235', amount: 78500.00, transaction_type: 'wire_transfer', merchant_category: 'unknown', device_type: 'desktop', location: 'lagos', risk_score: 0.89 },
  { transaction_id: 'TXN-10236', amount: 340.00, transaction_type: 'purchase', merchant_category: 'grocery', device_type: 'mobile', location: 'delhi', risk_score: 0.05 },
  { transaction_id: 'TXN-10237', amount: 49999.00, transaction_type: 'withdrawal', merchant_category: 'atm', device_type: 'card', location: 'chennai', risk_score: 0.72 },
  { transaction_id: 'TXN-10238', amount: 125.00, transaction_type: 'purchase', merchant_category: 'food', device_type: 'mobile', location: 'bangalore', risk_score: 0.03 },
  { transaction_id: 'TXN-10239', amount: 92000.00, transaction_type: 'wire_transfer', merchant_category: 'crypto', device_type: 'desktop', location: 'unknown', risk_score: 0.95 },
  { transaction_id: 'TXN-10240', amount: 560.00, transaction_type: 'purchase', merchant_category: 'clothing', device_type: 'mobile', location: 'hyderabad', risk_score: 0.08 },
  { transaction_id: 'TXN-10241', amount: 35200.00, transaction_type: 'transfer', merchant_category: 'p2p', device_type: 'mobile', location: 'kolkata', risk_score: 0.61 },
  { transaction_id: 'TXN-10242', amount: 890.00, transaction_type: 'purchase', merchant_category: 'pharmacy', device_type: 'mobile', location: 'pune', risk_score: 0.07 },
  { transaction_id: 'TXN-10243', amount: 67800.00, transaction_type: 'wire_transfer', merchant_category: 'shell_company', device_type: 'vpn', location: 'offshore', risk_score: 0.93 },
  { transaction_id: 'TXN-10244', amount: 2100.00, transaction_type: 'purchase', merchant_category: 'electronics', device_type: 'desktop', location: 'mumbai', risk_score: 0.18 },
  { transaction_id: 'TXN-10245', amount: 45000.00, transaction_type: 'withdrawal', merchant_category: 'atm', device_type: 'cloned_card', location: 'jaipur', risk_score: 0.84 },
  { transaction_id: 'TXN-10246', amount: 175.00, transaction_type: 'purchase', merchant_category: 'transport', device_type: 'mobile', location: 'delhi', risk_score: 0.02 },
  { transaction_id: 'TXN-10247', amount: 88400.00, transaction_type: 'transfer', merchant_category: 'unknown', device_type: 'tor_browser', location: 'unknown', risk_score: 0.97 },
  { transaction_id: 'TXN-10248', amount: 430.00, transaction_type: 'purchase', merchant_category: 'restaurant', device_type: 'mobile', location: 'bangalore', risk_score: 0.04 },
];

let uploadedData = null;
let resultsData = [];

// ---- CSV Upload ----
document.addEventListener('DOMContentLoaded', () => {
  const csvInput = document.getElementById('csv-input');
  const uploadBox = document.getElementById('upload-box');

  if (csvInput) {
    csvInput.addEventListener('change', handleFileUpload);
  }

  if (uploadBox) {
    uploadBox.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadBox.classList.add('dragover');
    });
    uploadBox.addEventListener('dragleave', () => {
      uploadBox.classList.remove('dragover');
    });
    uploadBox.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadBox.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith('.csv')) {
        parseCSVFile(file);
      }
    });
  }
});

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) {
    document.getElementById('file-name').textContent = file.name;
    parseCSVFile(file);
  }
}

function parseCSVFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || '';
      });
      data.push(row);
    }
    uploadedData = data;
    showPreview(data, headers);
  };
  reader.readAsText(file);
}

function loadSampleData() {
  uploadedData = SAMPLE_DATA;
  document.getElementById('file-name').textContent = 'sample_transactions.csv';
  const headers = Object.keys(SAMPLE_DATA[0]);
  showPreview(SAMPLE_DATA, headers);
}

function showPreview(data, headers) {
  const section = document.getElementById('preview-section');
  const thead = document.getElementById('preview-thead');
  const tbody = document.getElementById('preview-tbody');
  const rowCount = document.getElementById('row-count');

  thead.innerHTML = '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
  tbody.innerHTML = data.map(row =>
    '<tr>' + headers.map(h => `<td>${row[h]}</td>`).join('') + '</tr>'
  ).join('');

  rowCount.textContent = `${data.length} rows`;
  section.style.display = 'block';

  // Hide results if previously shown
  document.getElementById('results-section').style.display = 'none';

  section.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ---- Process Data (Mock AI Pipeline) ----
function processData() {
  if (!uploadedData) return;

  const btn = document.getElementById('process-btn');
  btn.disabled = true;

  const overlay = document.getElementById('processing-overlay');
  overlay.style.display = 'block';
  overlay.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const steps = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5'];
  const texts = [
    'Encoding transaction features into quantum states...',
    'Executing parameterized quantum circuit...',
    'Extracting Pauli expectation values...',
    'Running Actor-Critic RL inference...',
    'Generating fraud probability labels...'
  ];

  let i = 0;
  function nextStep() {
    if (i > 0) {
      document.getElementById(steps[i - 1]).classList.remove('active');
      document.getElementById(steps[i - 1]).classList.add('done');
      document.getElementById(steps[i - 1]).textContent = '✓ ' + document.getElementById(steps[i - 1]).textContent.substring(2);
    }
    if (i < steps.length) {
      document.getElementById(steps[i]).classList.add('active');
      document.getElementById('processing-text').textContent = texts[i];
      i++;
      setTimeout(nextStep, 700 + Math.random() * 400);
    } else {
      setTimeout(showResults, 500);
    }
  }

  // Reset steps
  steps.forEach(id => {
    const el = document.getElementById(id);
    el.classList.remove('done', 'active');
    el.textContent = '○ ' + el.textContent.substring(2);
  });

  nextStep();
}

function showResults() {
  const overlay = document.getElementById('processing-overlay');
  overlay.style.display = 'none';

  resultsData = uploadedData.map(row => {
    const riskScore = parseFloat(row.risk_score) || Math.random();
    // Generate fraud probability based on risk_score with some noise
    const noise = (Math.random() - 0.5) * 0.15;
    let fraudProb = Math.min(1, Math.max(0, riskScore + noise));
    fraudProb = Math.round(fraudProb * 100) / 100;
    const label = fraudProb >= 0.5 ? 'FRAUD' : 'LEGITIMATE';

    return {
      transaction_id: row.transaction_id,
      amount: row.amount,
      fraud_probability: fraudProb,
      label: label
    };
  });

  const tbody = document.getElementById('results-tbody');
  tbody.innerHTML = resultsData.map(r => {
    const labelClass = r.label === 'FRAUD' ? 'label-fraud' : 'label-legit';
    const probClass = r.fraud_probability >= 0.5 ? 'prob-high' : 'prob-low';
    return `<tr>
      <td>${r.transaction_id}</td>
      <td>₹${Number(r.amount).toLocaleString('en-IN')}</td>
      <td class="${probClass}">${(r.fraud_probability * 100).toFixed(1)}%</td>
      <td><span class="${labelClass}">${r.label}</span></td>
    </tr>`;
  }).join('');

  const fraudCount = resultsData.filter(r => r.label === 'FRAUD').length;
  const legitCount = resultsData.filter(r => r.label === 'LEGITIMATE').length;

  document.getElementById('fraud-count').textContent = `🔴 ${fraudCount} Fraud`;
  document.getElementById('legit-count').textContent = `🟢 ${legitCount} Legitimate`;

  const section = document.getElementById('results-section');
  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  document.getElementById('process-btn').disabled = false;
}

// ---- Download Results ----
function downloadResults() {
  if (!resultsData.length) return;
  const headers = ['transaction_id', 'amount', 'fraud_probability', 'label'];
  let csv = headers.join(',') + '\n';
  resultsData.forEach(r => {
    csv += `${r.transaction_id},${r.amount},${r.fraud_probability},${r.label}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'quantum_rush_results.csv';
  a.click();
  URL.revokeObjectURL(url);
}


// ---- Core System Terminal Simulation ----
let coreSimulationRun = false;

function runCoreSimulation() {
  const body = document.getElementById('terminal-body');
  if (!body) return;

  // Reset terminal
  body.innerHTML = '<div class="terminal-line prompt">$ quantum-rush --start-core</div>';
  coreSimulationRun = true;

  const logs = [
    { text: '', cls: 'dim', delay: 200 },
    { text: '[BOOT] Quantum Rush Core Engine v2.4.1', cls: 'accent', delay: 300 },
    { text: '[BOOT] Loading configuration from /etc/quantum-rush/config.yaml', cls: 'info', delay: 200 },
    { text: '[BOOT] Environment: production | GPU: NVIDIA A100 | QPU: Simulator', cls: 'info', delay: 250 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[API]  Starting FastAPI server on 0.0.0.0:8000 ...', cls: 'info', delay: 400 },
    { text: '[API]  ✓ Backend API status: ONLINE (200 OK)', cls: 'success', delay: 300 },
    { text: '[API]  ✓ Health check endpoint: /api/v1/health → 200', cls: 'success', delay: 200 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[QCIR] Initializing parameterized quantum circuit ...', cls: 'cyan', delay: 500 },
    { text: '[QCIR] Circuit depth: 6 layers | Qubits: 8 | Parameters: 48', cls: 'info', delay: 300 },
    { text: '[QCIR] Ansatz: EfficientSU2 with entanglement="full"', cls: 'info', delay: 250 },
    { text: '[QCIR] Backend: AerSimulator (statevector) | Shots: 1024', cls: 'info', delay: 200 },
    { text: '[QCIR] ✓ Quantum circuit compiled and optimized', cls: 'success', delay: 350 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[FEAT] Executing quantum feature extraction pipeline ...', cls: 'cyan', delay: 400 },
    { text: '[FEAT] Encoding: AmplitudeEmbedding (7 classical features → 8 qubits)', cls: 'info', delay: 300 },
    { text: '[FEAT] Measuring Pauli-Z expectations on all qubits ...', cls: 'info', delay: 350 },
    { text: '[FEAT] Measuring Pauli-X expectations on all qubits ...', cls: 'info', delay: 300 },
    { text: '[FEAT] Measuring Pauli-Y expectations on all qubits ...', cls: 'info', delay: 250 },
    { text: '[FEAT] ✓ 24 Pauli features extracted successfully', cls: 'success', delay: 300 },
    { text: '[FEAT]   → Feature vector: [0.42, -0.18, 0.73, 0.05, -0.61, ...]', cls: 'dim', delay: 200 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[RL]   Loading Actor-Critic model (SAC variant) ...', cls: 'cyan', delay: 400 },
    { text: '[RL]   Actor network:  [24] → 128 → 64 → [2] (softmax)', cls: 'info', delay: 250 },
    { text: '[RL]   Critic network: [24] → 128 → 64 → [1] (value)', cls: 'info', delay: 250 },
    { text: '[RL]   Optimizer: Adam (lr=3e-4) | γ=0.99 | τ=0.005', cls: 'info', delay: 200 },
    { text: '[RL]   Replay buffer: 100,000 transitions loaded', cls: 'info', delay: 250 },
    { text: '[RL]   ✓ Actor-Critic model initialized and ready', cls: 'success', delay: 300 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[PRED] Running inference on sample transaction TXN-90421 ...', cls: 'cyan', delay: 500 },
    { text: '[PRED] Quantum encoding: 12.1ms | Feature extraction: 8.3ms', cls: 'info', delay: 300 },
    { text: '[PRED] RL inference: 1.8ms | Total: 22.2ms', cls: 'info', delay: 200 },
    { text: '[PRED] ✓ Result: FRAUD (probability=0.89, confidence=0.94)', cls: 'warning', delay: 350 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[LEARN] Self-learning event triggered ...', cls: 'cyan', delay: 400 },
    { text: '[LEARN] False positive correction: TXN-90102 reclassified', cls: 'info', delay: 300 },
    { text: '[LEARN] Replay buffer updated with corrective signal', cls: 'info', delay: 250 },
    { text: '[LEARN] Actor-Critic model updated (step 142,857)', cls: 'info', delay: 300 },
    { text: '[LEARN] ✓ Self-learning event registered successfully', cls: 'success', delay: 250 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[METRICS] Current model performance:', cls: 'accent', delay: 400 },
    { text: '[METRICS]   Precision:  0.967', cls: 'info', delay: 150 },
    { text: '[METRICS]   Recall:     0.943', cls: 'info', delay: 150 },
    { text: '[METRICS]   F1-Score:   0.955', cls: 'info', delay: 150 },
    { text: '[METRICS]   False Positive Rate: 0.021', cls: 'success', delay: 150 },
    { text: '[METRICS]   Avg Latency: 18.4ms', cls: 'info', delay: 150 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '[CORE] ✓ All systems operational. Quantum Rush is ready.', cls: 'success', delay: 500 },
    { text: '', cls: 'dim', delay: 100 },
    { text: '$ _', cls: 'prompt', delay: 0 },
  ];

  let idx = 0;
  let totalDelay = 400;

  function addLog() {
    if (idx >= logs.length) return;
    const log = logs[idx];
    totalDelay += log.delay;
    setTimeout(() => {
      const line = document.createElement('div');
      line.className = `terminal-line ${log.cls}`;
      line.textContent = log.text;
      body.appendChild(line);
      body.scrollTop = body.scrollHeight;
    }, totalDelay);
    idx++;
    if (idx < logs.length) {
      requestAnimationFrame(addLog);
    }
  }

  addLog();
}

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', () => {
  // Set home as active
  const home = document.getElementById('page-home');
  if (home) home.classList.add('active');
});
