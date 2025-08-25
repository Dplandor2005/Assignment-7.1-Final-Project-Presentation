// storage.js — localStorage helpers & schema
// Data shape: Task { id, title, course, dueDate, estimate, priority, notes, createdAt, completedAt, status }
// Status: 'open' | 'done'
const STORAGE_KEY = 'mindmate.tasks.v1';

export function loadTasks(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(err){
    console.error('Failed to load tasks', err);
    return [];
  }
}

export function saveTasks(tasks){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }catch(err){
    console.error('Failed to save tasks', err);
  }
}

export function exportJSON(tasks){
  const blob = new Blob([JSON.stringify(tasks, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mindmate-tasks.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url), 5000);
}