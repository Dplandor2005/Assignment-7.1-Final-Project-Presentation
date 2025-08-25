// analytics.js — simple canvas charts (vanilla)
export function summarize(tasks){
  const now = new Date();
  let open = 0, done = 0, overdue = 0;
  const timeByCourse = {}; // course => estimated hours (open only)

  for(const t of tasks){
    const isDone = t.status === 'done';
    const due = new Date(t.dueDate);
    if(isDone){ done++; }
    else{
      open++;
      if(due < now) overdue++;
      const key = (t.course||'General').trim() || 'General';
      timeByCourse[key] = (timeByCourse[key] || 0) + (Number(t.estimate)||0);
    }
  }
  return { open, done, overdue, timeByCourse };
}

function drawBarChart(ctx, labels, values, title){
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const pad = 40;
  ctx.clearRect(0,0,w,h);

  // Title
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e6edf3';
  ctx.fillText(title, pad, 24);

  const chartW = w - pad*2;
  const chartH = h - pad*2;
  const max = Math.max(1, ...values);
  const barW = chartW / (labels.length * 1.6);

  // Axes
  ctx.strokeStyle = 'rgba(255,255,255,.3)';
  ctx.beginPath();
  ctx.moveTo(pad, h-pad);
  ctx.lineTo(w-pad, h-pad);
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, h-pad);
  ctx.stroke();

  labels.forEach((label, i)=>{
    const x = pad + (i+0.5) * (chartW/labels.length);
    const val = values[i];
    const barH = (val / max) * (chartH * 0.9);
    const y = h - pad - barH;
    ctx.fillStyle = '#4f8cff'; // primary
    ctx.fillRect(x - barW/2, y, barW, barH);
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.font = '12px sans-serif';
    ctx.fillText(String(label), x, h - pad + 14);
    ctx.fillText(String(val), x, y - 6);
  });
}

export function renderStatusChart(canvas, summary){
  const labels = ['Open','Done','Overdue'];
  const values = [summary.open, summary.done, summary.overdue];
  const ctx = canvas.getContext('2d');
  drawBarChart(ctx, labels, values, 'Tasks by Status');
}

export function renderTimeByCourse(canvas, summary){
  const labels = Object.keys(summary.timeByCourse);
  const values = labels.map(k=>Number(summary.timeByCourse[k].toFixed(2)));
  const ctx = canvas.getContext('2d');
  drawBarChart(ctx, labels, values, 'Estimated Hours by Course (Open Tasks)');
}