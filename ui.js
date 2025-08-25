// ui.js — DOM rendering utilities
import { summarize, renderStatusChart, renderTimeByCourse } from './analytics.js';

export function el(tag, attrs={}, ...children){
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>{
    if(k==='class') node.className = v;
    else if(k.startsWith('on') && typeof v === 'function'){
      node.addEventListener(k.slice(2), v);
    }else if(v !== null && v !== undefined){
      node.setAttribute(k, v);
    }
  });
  for(const child of children){
    if(child==null) continue;
    node.append(child.nodeType ? child : document.createTextNode(child));
  }
  return node;
}

export function renderList(tasks, ul, {onToggle,onDelete,onEdit}){
  ul.innerHTML='';
  const now = new Date();

  tasks.forEach(task=>{
    const due = new Date(task.dueDate);
    const overdue = task.status !== 'done' && due < now;
    const li = el('li', {class:`task ${task.status} ${overdue?'overdue':''}`});

    const chk = el('input', {type:'checkbox', checked: task.status==='done', onchange: e=>onToggle(task.id, e.target.checked)});

    const info = el('div', {},
      el('div', {class:'title'}, task.title,
        task.priority ? el('span', {class:`badge ${task.priority}`}, task.priority) : null
      ),
      el('div', {class:'meta'},
        `Due: ${due.toLocaleDateString()} • Course: ${task.course||'—'} • Est: ${task.estimate||0}h`,
        task.notes ? ` • Notes: ${task.notes}` : ''
      )
    );

    const controls = el('div', {class:'controls'},
      el('button', {class:'icon-btn', title:'Edit', onclick: ()=>onEdit(task.id)}, '✏️'),
      el('button', {class:'icon-btn', title:'Delete', onclick: ()=>onDelete(task.id)}, '🗑️')
    );

    li.append(chk, info, controls);
    ul.append(li);
  });
}

export function updateCharts(tasks){
  const summary = summarize(tasks);
  const statusCanvas = document.getElementById('statusChart');
  const timeCanvas = document.getElementById('timeChart');
  renderStatusChart(statusCanvas, summary);
  renderTimeByCourse(timeCanvas, summary);
}