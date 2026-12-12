const $ = id => document.getElementById(id)
const fields = ['ask','offer','meet']
const prefix = '#invite='

// Only the three previewed fields are carried in the URL fragment.
function encode(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decode(text) {
  if (!/^[A-Za-z0-9_-]{1,3800}$/.test(text)) return null
  try {
    const raw = atob(text.replaceAll('-','+').replaceAll('_','/'))
    const payload = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw, c=>c.charCodeAt(0))))
    if (!payload || typeof payload !== 'object') return null
    const valid = fields.every(key=>typeof payload[key] === 'string' && payload[key].trim() && payload[key].length <= $(key).maxLength)
    return valid ? payload : null
  } catch {
    return null
  }
}

export function invitation({ t, note, defaults }) {
  const dialog = $('invite')
  let receiving = false
  let lastDefaults = ''
  const labels = [t('What to do together','想一起做的事'),t('What the inviter brings','发起人能提供'),t('When and where','时间和地点')]

  function editor() {
    $('edit').hidden = false
    $('preview').hidden = true
    $('invite-heading').textContent = t('Create an invite','创建邀约')
    if (!dialog.open) dialog.showModal()
    $('ask').focus()
  }
  for (const opener of document.querySelectorAll('[data-compose]')) {
    opener.addEventListener('click',()=>{
      if ($('details').open) $('details').close()
      const values = defaults()
      if (lastDefaults !== JSON.stringify(values)) {
        lastDefaults = JSON.stringify(values)
        for (const key of fields) $(key).value = values[key]
      }
      receiving = false
      editor()
    })
  }
  function preview(data) {
    $('edit').hidden = true
    $('preview').hidden = false
    $('invite-heading').textContent = receiving ? t('An invitation to meet','一份见面邀请') : t('Your invitation','预览邀约')
    $('letter').replaceChildren()
    fields.forEach((key,i)=>note($('letter'),labels[i],data[key]))
    $('feedback').textContent = ''
    $('share-field').hidden = receiving
    $('reply-field').hidden = !receiving
    $('change').textContent = receiving ? t('Close','关闭') : t('Edit','返回修改')
    $('copy').querySelector('span').textContent = receiving ? t('Copy reply','复制回复') : t('Copy link','复制链接')
    if (receiving) {
      $('prompt').textContent = t('Edit your reply, then send it back in the chat where you received this invitation.', '修改下方回复，复制后回到收到链接的聊天里发给对方。')
      $('reply').value = t('I’m interested. Can we confirm the details for '+data.meet+'?', '我有兴趣。我们可以再确认一下「'+data.meet+'」的安排吗？')
    } else {
      const link = new URL(location.href)
      link.search = ''
      link.hash = prefix + encode(data)
      $('invite-url').value = link.href
      $('prompt').textContent = t('Copy the link and send it to the person you have in mind. They can reply in your chat.', '复制链接，自己发给想约的人。对方打开后，可以在原聊天中回复你。')
    }
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    if (!receiving) $('copy').focus()
  }
  function readInvite() {
    if (!location.hash.startsWith(prefix)) return
    const data = decode(location.hash.slice(prefix.length))
    if (data) {
      receiving = true
      preview(data)
    } else {
      $('edit').hidden = true
      $('preview').hidden = true
      $('invite-heading').textContent = t('Incomplete link. Ask for a new invitation.','链接不完整，请对方重新分享邀约。')
      if (!dialog.open) dialog.showModal()
    }
  }
  $('edit').onsubmit = event => {
    event.preventDefault()
    const data = {}
    for (const key of fields) {
      const control = $(key)
      control.value = control.value.trim()
      if (!control.reportValidity()) return
      data[key] = control.value
    }
    preview(data)
  }
  $('change').onclick = () => receiving ? dialog.close() : editor()
  $('copy').onclick = async () => {
    const target = receiving ? $('reply') : $('invite-url')
    if (!target.value.trim()) {
      target.focus()
      $('feedback').textContent = t('Write a reply first.','请先填写回复。')
      return
    }
    try {
      await navigator.clipboard.writeText(target.value)
      $('feedback').textContent = receiving ? t('Reply copied.','回复已复制。') : t('Link copied.','邀约链接已复制。')
    } catch {
      target.focus()
      target.select()
      $('feedback').textContent = t('Select and copy the text above.','请复制上方已选中的内容。')
    }
  }
  dialog.onclose = () => {
    if (location.hash.startsWith(prefix)) {
      const here = new URL(location.href)
      here.hash = ''
      history.replaceState(null,'',here)
      const other = new URL($('language').href)
      other.hash = ''
      $('language').href = other.href
    }
    receiving = false
  }
  for (const box of document.querySelectorAll('dialog')) {
    box.addEventListener('click',event=>{
      if (event.target !== box) return
      const rect = box.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) box.close()
    })
  }
  window.addEventListener('hashchange',readInvite)
  readInvite()
}
