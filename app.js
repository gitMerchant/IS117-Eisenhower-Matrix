// Simple, beginner-friendly JavaScript for the Todo app
var STORAGE_KEY = 'todo_tasks_v2'
var tasks = []

// Create a short id for tasks
function makeId() {
  return Date.now().toString(36) + Math.floor(Math.random() * 100000).toString(36)
}

// Load tasks from localStorage
function loadTasks() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      tasks = JSON.parse(raw)
    } else {
      tasks = []
    }
  } catch (err) {
    tasks = []
  }
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

// Add a new task object and refresh the UI
function addTask(title, estimate, unit, description, urgent, important) {
  if (!title) {
    return
  }
  var task = {
    id: makeId(),
    title: title,
    estimate: estimate || '',
    unit: unit || 'minutes',
    description: description || '',
    urgent: urgent ? true : false,
    important: important ? true : false,
    done: false,
    created: Date.now()
  }
  tasks.push(task)
  saveTasks()
  renderTasks()
}

// Remove a task by id
function deleteTask(id) {
  for (var i = tasks.length - 1; i >= 0; i--) {
    if (tasks[i].id === id) {
      tasks.splice(i, 1)
      break
    }
  }
  saveTasks()
  renderTasks()
}

// Toggle done/undone for a task
function toggleTaskDone(id) {
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].done = !tasks[i].done
      break
    }
  }
  saveTasks()
  renderTasks()
}

// Decide which quadrant a task belongs to
function getQuadrantIndex(task) {
  if (task.urgent && task.important) {
    return 0
  } else if (!task.urgent && task.important) {
    return 1
  } else if (task.urgent && !task.important) {
    return 2
  }
  return 3
}

// Render all tasks into their quadrants
function renderTasks() {
  for (var q = 0; q < 4; q++) {
    var ul = document.getElementById('q' + q)
    // Clear existing items
    ul.innerHTML = ''

    // Collect undone then done tasks to show undone first
    var undone = []
    var done = []
    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i]
      if (getQuadrantIndex(t) !== q) continue
      if (t.done) done.push(t)
      else undone.push(t)
    }
    var items = undone.concat(done)

    for (var j = 0; j < items.length; j++) {
      var task = items[j]
      var li = document.createElement('li')
      li.className = 'task-row'
      if (task.done) li.classList.add('completed')

      // Checkbox
      var cb = document.createElement('input')
      cb.type = 'checkbox'
      cb.checked = task.done
      cb.className = 'form-check-input flex-shrink-0'
      ;(function(id){
        cb.addEventListener('change', function(){ toggleTaskDone(id) })
      })(task.id)

      // Title and estimate
      var titleDiv = document.createElement('div')
      titleDiv.className = 'task-title'
      var est = ''
      if (task.estimate) {
        est = ' — ' + task.estimate + (task.unit === 'hours' ? 'h' : 'm')
      }
      titleDiv.textContent = task.title + est

      // Optional description
      if (task.description) {
        var d = document.createElement('div')
        d.className = 'desc'
        d.textContent = task.description
        titleDiv.appendChild(d)
      }

      // Controls: Edit and Delete
      var controls = document.createElement('div')
      controls.className = 'controls'

      var editBtn = document.createElement('button')
      editBtn.className = 'btn btn-sm btn-outline-secondary'
      editBtn.textContent = 'Edit'
      ;(function(liElem, tsk){
        editBtn.addEventListener('click', function(){ startEdit(liElem, tsk) })
      })(li, task)

      var delBtn = document.createElement('button')
      delBtn.className = 'btn btn-sm btn-outline-danger'
      delBtn.textContent = 'Delete'
      ;(function(id){
        delBtn.addEventListener('click', function(){
          if (confirm('Delete this task?')) deleteTask(id)
        })
      })(task.id)

      controls.appendChild(editBtn)
  controls.appendChild(delBtn)

      li.appendChild(cb)
      li.appendChild(titleDiv)
      li.appendChild(controls)

      ul.appendChild(li)
    }
  }
}

// Start inline editing of a task inside the list item
function startEdit(li, task) {
  // Clear li and build simple inputs
  li.innerHTML = ''
  li.className = 'task-row editing'

  var cb = document.createElement('input')
  cb.type = 'checkbox'
  cb.checked = task.done
  cb.className = 'form-check-input flex-shrink-0'
  ;(function(id){ cb.addEventListener('change', function(){ toggleTaskDone(id) }) })(task.id)

  var titleIn = document.createElement('input')
  titleIn.value = task.title
  titleIn.className = 'form-control form-control-sm'
  titleIn.style.minWidth = '140px'

  var estimateIn = document.createElement('input')
  estimateIn.type = 'number'
  estimateIn.step = '0.25'
  estimateIn.min = '0'
  estimateIn.value = task.estimate
  estimateIn.className = 'form-control form-control-sm'

  var unitSel = document.createElement('select')
  unitSel.className = 'form-select form-select-sm'
  var oMin = document.createElement('option')
  oMin.value = 'minutes'; oMin.textContent = 'minutes'
  var oH = document.createElement('option')
  oH.value = 'hours'; oH.textContent = 'hours'
  unitSel.appendChild(oMin); unitSel.appendChild(oH)
  unitSel.value = task.unit || 'minutes'

  var descIn = document.createElement('input')
  descIn.value = task.description || ''
  descIn.className = 'form-control form-control-sm'
  descIn.style.minWidth = '200px'

  var saveBtn = document.createElement('button')
  saveBtn.className = 'btn btn-sm btn-primary'
  saveBtn.textContent = 'Save'
  saveBtn.addEventListener('click', function(){
    var newTitle = titleIn.value.trim()
    if (!newTitle) { alert('Title required'); return }
    task.title = newTitle
    task.estimate = estimateIn.value
    task.unit = unitSel.value
    task.description = descIn.value.trim()
    saveTasks()
    renderTasks()
  })

  var cancelBtn = document.createElement('button')
  cancelBtn.className = 'btn btn-sm btn-outline-secondary'
  cancelBtn.textContent = 'Cancel'
  cancelBtn.addEventListener('click', function(){ renderTasks() })

  var ctrl = document.createElement('div')
  ctrl.className = 'controls'
  ctrl.appendChild(saveBtn)
  ctrl.appendChild(cancelBtn)

  li.appendChild(cb)
  li.appendChild(titleIn)
  li.appendChild(estimateIn)
  li.appendChild(unitSel)
  li.appendChild(descIn)
  li.appendChild(ctrl)
}

// Wire up UI after the page loads
window.addEventListener('DOMContentLoaded', function(){
  loadTasks()
  renderTasks()

  var title = document.getElementById('title')
  var estimate = document.getElementById('estimate')
  var estimateUnit = document.getElementById('estimateUnit')
  var description = document.getElementById('description')
  var importance = document.getElementById('importance')
  var urgency = document.getElementById('urgency')
  var addBtn = document.getElementById('addBtn')

  addBtn.addEventListener('click', function(){
    var imp = (importance.value === 'important')
    var urg = (urgency.value === 'urgent')
    addTask(title.value.trim(), estimate.value.trim(), estimateUnit.value, description.value.trim(), urg, imp)
    title.value = ''
    estimate.value = ''
    description.value = ''
    importance.value = 'important'
    urgency.value = 'urgent'
    title.focus()
  })

  title.addEventListener('keydown', function(e){ if (e.key === 'Enter') addBtn.click() })
})
