// Summary Dashboard JavaScript
var STORAGE_KEY = 'todo_tasks_v2'
var tasks = []
var currentFilter = 'important'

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

// Get quadrant index from task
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

// Convert estimate to hours
function convertToHours(estimate, unit) {
  if (!estimate) return 0
  estimate = parseFloat(estimate)
  if (unit === 'hours') {
    return estimate
  }
  return estimate / 60
}

// Calculate statistics
function calculateStats() {
  var total = tasks.length
  var completed = tasks.filter(function(t) { return t.done }).length
  var pending = total - completed
  var rate = total === 0 ? 0 : Math.round((completed / total) * 100)
  
  return {
    total: total,
    completed: completed,
    pending: pending,
    rate: rate
  }
}

// Get tasks by quadrant
function getTasksByQuadrant() {
  var quadrants = [[], [], [], []]
  for (var i = 0; i < tasks.length; i++) {
    var q = getQuadrantIndex(tasks[i])
    quadrants[q].push(tasks[i])
  }
  return quadrants
}

// Get effort by quadrant
function getEffortByQuadrant() {
  var quadrants = getTasksByQuadrant()
  var efforts = [0, 0, 0, 0]
  
  for (var q = 0; q < 4; q++) {
    for (var i = 0; i < quadrants[q].length; i++) {
      efforts[q] += convertToHours(quadrants[q][i].estimate, quadrants[q][i].unit)
    }
  }
  return efforts
}

// Render distribution chart
function renderDistributionChart() {
  var quadrants = getTasksByQuadrant()
  var counts = [quadrants[0].length, quadrants[1].length, quadrants[2].length, quadrants[3].length]
  var total = counts.reduce(function(a, b) { return a + b }, 0)
  
  // Update legend counts
  document.getElementById('q0Count').textContent = counts[0]
  document.getElementById('q1Count').textContent = counts[1]
  document.getElementById('q2Count').textContent = counts[2]
  document.getElementById('q3Count').textContent = counts[3]
  
  var svg = document.getElementById('distributionChart')
  svg.innerHTML = ''
  
  var colors = ['#ff6b6b', '#4ecdc4', '#ffd93d', '#a8dadc']
  var radius = 80
  var centerX = 120
  var centerY = 150
  
  if (total === 0) {
    var text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    text.setAttribute('x', '200')
    text.setAttribute('y', '150')
    text.setAttribute('text-anchor', 'middle')
    text.setAttribute('dy', '.3em')
    text.setAttribute('font-size', '16')
    text.setAttribute('fill', '#888')
    text.textContent = 'No tasks yet'
    svg.appendChild(text)
    return
  }
  
  var currentAngle = -Math.PI / 2
  
  for (var i = 0; i < 4; i++) {
    var sliceAngle = (counts[i] / total) * 2 * Math.PI
    var endAngle = currentAngle + sliceAngle
    
    var largeArc = sliceAngle > Math.PI ? 1 : 0
    
    var x1 = centerX + radius * Math.cos(currentAngle)
    var y1 = centerY + radius * Math.sin(currentAngle)
    var x2 = centerX + radius * Math.cos(endAngle)
    var y2 = centerY + radius * Math.sin(endAngle)
    
    var pathData = [
      'M', centerX, centerY,
      'L', x1, y1,
      'A', radius, radius, 0, largeArc, 1, x2, y2,
      'Z'
    ].join(' ')
    
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', pathData)
    path.setAttribute('fill', colors[i])
    path.setAttribute('stroke', 'white')
    path.setAttribute('stroke-width', '2')
    svg.appendChild(path)
    
    // Add label
    var labelAngle = currentAngle + sliceAngle / 2
    var labelRadius = radius * 0.65
    var labelX = centerX + labelRadius * Math.cos(labelAngle)
    var labelY = centerY + labelRadius * Math.sin(labelAngle)
    
    var text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    text.setAttribute('x', labelX)
    text.setAttribute('y', labelY)
    text.setAttribute('text-anchor', 'middle')
    text.setAttribute('dy', '.3em')
    text.setAttribute('font-size', '14')
    text.setAttribute('font-weight', 'bold')
    text.setAttribute('fill', 'white')
    text.textContent = counts[i]
    svg.appendChild(text)
    
    currentAngle = endAngle
  }
}

// Render effort chart (bar chart)
function renderEffortChart() {
  var efforts = getEffortByQuadrant()
  var maxEffort = Math.max.apply(null, efforts) || 1
  
  var svg = document.getElementById('effortChart')
  svg.innerHTML = ''
  
  var colors = ['#ff6b6b', '#4ecdc4', '#ffd93d', '#a8dadc']
  var labels = ['Urgent &\nImportant', 'Not Urgent &\nImportant', 'Urgent &\nNot Important', 'Not Urgent &\nNot Important']
  
  var barWidth = 60
  var chartHeight = 180
  var padding = 20
  
  if (maxEffort === 0) {
    var text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    text.setAttribute('x', '200')
    text.setAttribute('y', '125')
    text.setAttribute('text-anchor', 'middle')
    text.setAttribute('font-size', '16')
    text.setAttribute('fill', '#888')
    text.textContent = 'No tasks with estimates'
    svg.appendChild(text)
    return
  }
  
  for (var i = 0; i < 4; i++) {
    var barHeight = (efforts[i] / maxEffort) * chartHeight
    var x = padding + i * (barWidth + 40)
    var y = padding + chartHeight - barHeight
    
    // Draw bar
    var rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('x', x)
    rect.setAttribute('y', y)
    rect.setAttribute('width', barWidth)
    rect.setAttribute('height', barHeight)
    rect.setAttribute('fill', colors[i])
    svg.appendChild(rect)
    
    // Draw value label
    var valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    valueText.setAttribute('x', x + barWidth / 2)
    valueText.setAttribute('y', y - 5)
    valueText.setAttribute('text-anchor', 'middle')
    valueText.setAttribute('font-size', '12')
    valueText.setAttribute('font-weight', 'bold')
    valueText.setAttribute('fill', '#333')
    valueText.textContent = efforts[i].toFixed(1) + 'h'
    svg.appendChild(valueText)
    
    // Draw label
    var labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    labelText.setAttribute('x', x + barWidth / 2)
    labelText.setAttribute('y', padding + chartHeight + 15)
    labelText.setAttribute('text-anchor', 'middle')
    labelText.setAttribute('font-size', '10')
    labelText.setAttribute('fill', '#666')
    labelText.textContent = labels[i]
    svg.appendChild(labelText)
  }
  
  // Draw baseline
  var line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line.setAttribute('x1', padding - 5)
  line.setAttribute('y1', padding + chartHeight)
  line.setAttribute('x2', 380)
  line.setAttribute('y2', padding + chartHeight)
  line.setAttribute('stroke', '#ccc')
  line.setAttribute('stroke-width', '1')
  svg.appendChild(line)
}

// Render filtered task list
function renderFilteredTasks() {
  var list = document.getElementById('filteredTaskList')
  var filtered = []
  
  if (currentFilter === 'important') {
    filtered = tasks.filter(function(t) { return t.important && !t.done })
  } else if (currentFilter === 'urgent') {
    filtered = tasks.filter(function(t) { return t.urgent && !t.done })
  } else {
    filtered = tasks.filter(function(t) { return !t.done })
  }
  
  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty-state">No tasks matching this filter.</li>'
    return
  }
  
  list.innerHTML = ''
  for (var i = 0; i < filtered.length; i++) {
    var task = filtered[i]
    var li = document.createElement('li')
    li.className = 'task-item'
    
    var priority = ''
    if (task.urgent && task.important) {
      priority = 'Urgent & Important'
    } else if (!task.urgent && task.important) {
      priority = 'Important'
    } else if (task.urgent && !task.important) {
      priority = 'Urgent'
    } else {
      priority = 'Low Priority'
    }
    
    var estimate = task.estimate ? ' (' + task.estimate + ' ' + task.unit + ')' : ''
    
    li.innerHTML = '<strong>' + task.title + '</strong>' +
                   '<span class="priority-badge">' + priority + '</span>' +
                   '<span class="estimate">' + estimate + '</span>'
    list.appendChild(li)
  }
}

// Update dashboard
function updateDashboard() {
  loadTasks()
  var stats = calculateStats()
  
  document.getElementById('totalTasks').textContent = stats.total
  document.getElementById('completedTasks').textContent = stats.completed
  document.getElementById('pendingTasks').textContent = stats.pending
  document.getElementById('completionRate').textContent = stats.rate + '%'
  
  renderDistributionChart()
  renderEffortChart()
  renderFilteredTasks()
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  updateDashboard()
  
  // Add event listeners to filter buttons
  var filterButtons = document.querySelectorAll('.tab-btn')
  for (var i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener('click', function(e) {
      // Remove active class from all buttons
      for (var j = 0; j < filterButtons.length; j++) {
        filterButtons[j].classList.remove('active')
      }
      // Add active class to clicked button
      e.target.classList.add('active')
      currentFilter = e.target.getAttribute('data-filter')
      renderFilteredTasks()
    })
  }
  
  // Refresh dashboard every 5 seconds to reflect changes
  setInterval(function() {
    updateDashboard()
  }, 5000)
})
