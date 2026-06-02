// Task Manager - simple accessible app with localStorage persistence
const STORAGE_KEY = 'task-manager.tasks'

function qs(id){return document.getElementById(id)}

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}

function loadTasks(){
  try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||[]}
  catch(e){return []}
}

function saveTasks(tasks){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks))
}

function render(tasks){
  const list = qs('tasksList')
  list.innerHTML = ''
  tasks.forEach(t=>{
    const li = document.createElement('li')
    li.className = 'task-item'
    li.dataset.id = t.id
    if(t.completed) li.classList.add('completed')

    const checkbox = document.createElement('button')
    checkbox.className = 'task-check'
    checkbox.setAttribute('aria-pressed', String(!!t.completed))
    checkbox.setAttribute('aria-label', t.completed? 'Mark task as not completed' : 'Mark task as completed')
    checkbox.innerHTML = t.completed? '✓' : ''
    checkbox.addEventListener('click', ()=>{
      t.completed = !t.completed
      saveTasks(tasks)
      render(tasks)
    })

    const desc = document.createElement('div')
    desc.className = 'task-desc'
    desc.tabIndex = 0
    desc.textContent = t.text

    const actions = document.createElement('div')
    actions.className = 'task-actions'

    const del = document.createElement('button')
    del.className = 'icon-btn'
    del.setAttribute('aria-label','Delete task')
    del.innerHTML = '🗑️'
    del.addEventListener('click', ()=>{
      const idx = tasks.findIndex(x=>x.id===t.id)
      if(idx>-1){tasks.splice(idx,1);saveTasks(tasks);render(tasks)}
    })

    actions.appendChild(del)

    li.appendChild(checkbox)
    li.appendChild(desc)
    li.appendChild(actions)

    list.appendChild(li)
  })

  const count = tasks.length
  const completed = tasks.filter(t=>t.completed).length
  qs('taskCount').textContent = `${count} task${count!==1?'s':''} · ${completed} completed`
}

function addTask(tasks,text){
  const trimmed = text.trim()
  if(!trimmed) return tasks
  const task = {id:uid(),text:trimmed,completed:false,created:Date.now()}
  tasks.unshift(task)
  saveTasks(tasks)
  return tasks
}

function clearCompleted(tasks){
  const remaining = tasks.filter(t=>!t.completed)
  saveTasks(remaining)
  return remaining
}

function clearAll(){
  localStorage.removeItem(STORAGE_KEY)
  return []
}

document.addEventListener('DOMContentLoaded',()=>{
  let tasks = loadTasks()
  render(tasks)

  const form = qs('taskForm')
  const input = qs('taskInput')
  form.addEventListener('submit',e=>{
    e.preventDefault()
    tasks = addTask(tasks,input.value)
    input.value = ''
    input.focus()
    render(tasks)
  })

  qs('clearCompleted').addEventListener('click',()=>{tasks = clearCompleted(tasks);render(tasks)})
  qs('clearAll').addEventListener('click',()=>{tasks = clearAll();render(tasks)})

  // keyboard: allow Enter to toggle focused task description
  qs('tasksList').addEventListener('keydown',e=>{
    if(e.key==='Enter' && document.activeElement.classList.contains('task-desc')){
      const id = document.activeElement.parentElement.dataset.id
      const t = tasks.find(tt=>tt.id===id)
      if(t){t.completed=!t.completed;saveTasks(tasks);render(tasks)}
    }
  })
})
