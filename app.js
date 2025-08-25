// app.js — App entry + business logic
import { loadTasks, saveTasks, exportJSON } from './storage.js';
import { renderList, updateCharts } from './ui.js';

// --- Data Model ---
function uid(){ return Math.random().toString(36).slice(2) + Date.now().toString(36); }

/** Create a normalized Task object */
function createTask(data){
  return {
    id: uid(),
    title: data.title.trim(),
    course: (data.course||'').trim(),
    dueDate: data.dueDate, // ISO yyyy-mm-dd
    estimate: Number(data.estimate)||0,
    priority: data.priority || 'medium',
    notes: (data.notes||'').trim(),
    createdAt: new Date().toISOString(),
    completedAt: null,
    status: 'open'
  };
}

let state = {
  tasks: loadTasks(),
  query: '',
  statusFilter: 'all',
  sortBy: 'due-asc'
};

// --- UI Elements ---
const form = document.getElementById('task-form');
const list = document.getElementById('task-list');
const search = document.getElementById('search');
const statusFilter = document.getElementById('statusFilter');
const sortBy = document.getElementById('sortBy');
const clearCompletedBtn = document.getElementById('clear-completed');
const exportBtn = document.getElementById('export-data');
const importInput = document.getElementById('import-file');

// --- Init ---
document.getElementById('year').textContent = new Date().getFullYear();
render();
updateCharts(state.tasks);

// --- Event Handlers ---
form.addEventListener('submit', e=>{
  e.preventDefault();
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  if(!data.title || !data.dueDate){
    alert('Please enter a Title and Due Date.');
    return;
  }

  const task = createTask(data);
  state.tasks.push(task);
  saveTasks(state.tasks);
  form.reset();
  render();
  updateCharts(state.tasks);
});

search.addEventListener('input', e=>{
  state.query = e.target.value.toLowerCase();
  render();
});

statusFilter.addEventListener('change', e=>{
  state.statusFilter = e.target.value;
  render();
});

sortBy.addEventListener('change', e=>{
  state.sortBy = e.target.value;
  render();
});

clearCompletedBtn.addEventListener('click', ()=>{
  if(confirm('Delete all completed tasks?')){
    state.tasks = state.tasks.filter(t=>t.status!=='done');
    saveTasks(state.tasks);
    render();
    updateCharts(state.tasks);
  }
});

exportBtn.addEventListener('click', ()=> exportJSON(state.tasks));

importInput.addEventListener('change', async e=>{
  const file = e.target.files?.[0];
  if(!file) return;
  try{
    const text = await file.text();
    const arr = JSON.parse(text);
    if(!Array.isArray(arr)) throw new Error('Invalid file');
    // simple validation
    const cleaned = arr.filter(t=>t && t.title && t.dueDate).map(t=>({
      id: t.id || uid(),
      title: String(t.title),
      course: String(t.course||''),
      dueDate: String(t.dueDate),
      estimate: Number(t.estimate)||0,
      priority: ['low','medium','high'].includes(t.priority)?t.priority:'medium',
      notes: String(t.notes||''),
      createdAt: t.createdAt || new Date().toISOString(),
      completedAt: t.completedAt || null,
      status: t.status==='done' ? 'done' : 'open'
    }));
    state.tasks = cleaned;
    saveTasks(state.tasks);
    render();
    updateCharts(state.tasks);
  }catch(err){
    console.error(err);
    alert('Failed to import. Please choose a valid MindMate JSON export.');
  }finally{
    e.target.value = '';
  }
});

// --- Render & Helpers ---
function getFiltered(){
  let tasks = [...state.tasks];
  if(state.query){
    tasks = tasks.filter(t=> (t.title+' '+(t.course||'')).toLowerCase().includes(state.query));
  }
  if(state.statusFilter!=='all'){
    if(state.statusFilter==='overdue'){
      const now = new Date();
      tasks = tasks.filter(t=> t.status!=='done' && new Date(t.dueDate) < now);
    }else{
      tasks = tasks.filter(t=> t.status===state.statusFilter);
    }
  }
  switch(state.sortBy){
    case 'due-asc': tasks.sort((a,b)=> new Date(a.dueDate) - new Date(b.dueDate)); break;
    case 'due-desc': tasks.sort((a,b)=> new Date(b.dueDate) - new Date(a.dueDate)); break;
    case 'priority':
      const order = {high:0, medium:1, low:2};
      tasks.sort((a,b)=> order[a.priority]-order[b.priority] || new Date(a.dueDate)-new Date(b.dueDate)); 
      break;
    case 'created-desc': tasks.sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt)); break;
  }
  return tasks;
}

function onToggle(id, checked){
  const t = state.tasks.find(t=>t.id===id);
  if(!t) return;
  t.status = checked ? 'done' : 'open';
  t.completedAt = checked ? new Date().toISOString() : null;
  saveTasks(state.tasks);
  render();
  updateCharts(state.tasks);
}

function onDelete(id){
  if(!confirm('Delete this task?')) return;
  state.tasks = state.tasks.filter(t=>t.id!==id);
  saveTasks(state.tasks);
  render();
  updateCharts(state.tasks);
}

function onEdit(id){
  const t = state.tasks.find(t=>t.id===id);
  if(!t) return;
  const title = prompt('Title', t.title); if(title===null) return;
  const course = prompt('Course', t.course||''); if(course===null) return;
  const dueDate = prompt('Due Date (YYYY-MM-DD)', t.dueDate); if(dueDate===null) return;
  const estimate = prompt('Est. Hours', String(t.estimate||0)); if(estimate===null) return;
  const priority = prompt('Priority (low|medium|high)', t.priority); if(priority===null) return;
  const notes = prompt('Notes', t.notes||''); if(notes===null) return;

  Object.assign(t, { title, course, dueDate, estimate:Number(estimate)||0, priority, notes });
  saveTasks(state.tasks);
  render();
  updateCharts(state.tasks);
}

function render(){
  renderList(getFiltered(), list, {onToggle, onDelete, onEdit});
}