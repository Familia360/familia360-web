const $ = selector => document.querySelector(selector)
const message = text => { $('#message').textContent = text }
const api = (path, body) => fetch('/api/' + path, body && {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify(body)
})
const unavailable = () => message('Could not reach Familia360. Please try again.')

function directory(users) {
  const search = $('[type=search]')
  function render() {
    const term = search.value.trim().toLowerCase()
    const matches = users.filter(user => (user.name + ' ' + user.email).toLowerCase().includes(term))
    const tbody = $('tbody')
    tbody.replaceChildren()
    for (const user of matches) {
      const row = tbody.insertRow()
      for (const value of [user.name, user.email, user.role, new Date(user.created_at).toLocaleDateString()]) {
        row.insertCell().textContent = value
      }
    }
    $('#count').textContent = matches.length + ' of ' + users.length + ' users'
  }
  search.oninput = render
  render()
}

async function load() {
  const response = await api('auth/me')
  if (response.status === 401) {
    $('#login').hidden = false
    const error = new URLSearchParams(location.search).get('error')
    if (error) {
      message(error === 'config' ? 'Google sign-in requires Auth0 setup. Please use email and password.' : 'Google sign-in failed. If you already have a password, use it to sign in.')
      history.replaceState(null, '', '/')
    }
    return
  }
  if (!response.ok) return unavailable()
  const user = await response.json()
  $('#logout').hidden = $('#account').hidden = false
  $('#name').textContent = user.name
  $('#identity').textContent = user.email
  if (user.role !== 'admin') return
  const admin = $('#admin')
  admin.hidden = false
  admin.onclick = async () => {
    admin.disabled = true
    message('')
    try {
      const list = await api('users')
      if (list.status === 401) return location.replace('/')
      if (list.status === 403) {
        admin.hidden = true
        return message('Admin access is no longer available.')
      }
      if (!list.ok) return unavailable()
      directory(await list.json())
      $('#home').hidden = true
      $('#directory').hidden = false
      $('#directory h1').focus()
    } catch { unavailable() }
    finally { admin.disabled = false }
  }
  $('#back').onclick = () => {
    $('#directory').hidden = true
    $('tbody').replaceChildren()
    $('[type=search]').oninput = null
    $('[type=search]').value = ''
    $('#home').hidden = false
    admin.focus()
  }
}

$('#show').onclick = () => {
  const reveal = $('#password').type === 'password'
  $('#password').type = reveal ? 'text' : 'password'
  $('#show').setAttribute('aria-pressed', reveal)
  $('#show').setAttribute('aria-label', reveal ? 'Hide password' : 'Show password')
}
$('form').onsubmit = async event => {
  event.preventDefault()
  $('#submit').disabled = true
  message('')
  try {
    const response = await api('auth/login', {email: $('#email').value, password: $('#password').value})
    if (response.ok) location.replace('/')
    else if (response.status === 401) message('Email or password is incorrect.')
    else if (response.status === 429) message('Too many attempts. Try again in a minute.')
    else unavailable()
  } catch { unavailable() }
  finally { $('#submit').disabled = false }
}
$('#logout').onclick = async () => {
  try {
    if ((await api('auth/logout', {})).ok) location.replace('/')
    else unavailable()
  } catch { unavailable() }
}
load().catch(unavailable)
