const runBtn = document.getElementById('runBtn');
const randomBtn = document.getElementById('randomBtn');
const totalSpan = document.getElementById('total');
const avgSpan = document.getElementById('avg');
const orderSpan = document.getElementById('order');
let chart = null;

randomBtn.addEventListener('click', async () => {
  const disk_size = parseInt(document.getElementById('disk_size').value) || 200;
  const n = 10;
  const resp = await fetch(`/random?n=${n}&disk_size=${disk_size}`);
  const data = await resp.json();
  document.getElementById('requests').value = data.requests.join(', ');
  document.getElementById('head').value = data.head;
});

runBtn.addEventListener('click', async () => {
  const algo = document.getElementById('algorithm').value;
  const direction = document.getElementById('direction').value;
  const disk_size = parseInt(document.getElementById('disk_size').value) || 200;
  const head = parseInt(document.getElementById('head').value) || 0;
  const reqText = document.getElementById('requests').value.trim();
  const reqs = reqText ? reqText.split(',').map(s => parseInt(s.trim())).filter(x => !Number.isNaN(x)) : [];

  const resp = await fetch('/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: reqs, head, disk_size, algorithm: algo, direction })
  });
  const data = await resp.json();
  if (resp.status !== 200) {
    alert(data.error || 'Error');
    return;
  }

  totalSpan.textContent = data.total_movement;
  avgSpan.textContent = Number(data.average_seek).toFixed(2);
  orderSpan.textContent = data.order.join(', ');

  // chart: x axis = step (0=head, 1..n served requests), y = cylinder
  const labels = data.positions.map((_, i) => i);
  const values = data.positions;

  const ctx = document.getElementById('chart').getContext('2d');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Head position',
        data: values,
        fill: false,
        tension: 0.2,
        pointRadius: 4,
      }]
    },
    options: {
      scales: {
        x: { title: { display: true, text: 'Step (0 = initial head)' } },
        y: { title: { display: true, text: 'Cylinder' }, beginAtZero: true }
      }
    }
  });
});