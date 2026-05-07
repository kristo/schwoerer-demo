;(function () {
  if (window.SchwoererChatWidgetLoaded) {
    return
  }
  window.SchwoererChatWidgetLoaded = true

  var script = document.currentScript
  var configuredUrl = script && script.dataset ? script.dataset.chatUrl : ''
  var sameDomainDefault = window.location.origin + '/schwoerer-chat/'
  var baseUrl = configuredUrl || sameDomainDefault
  var title = (script && script.dataset && script.dataset.title) || 'Hotel Chat'

  var language = navigator.language && navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'

  function withParam(url, key, value) {
    var separator = url.indexOf('?') === -1 ? '?' : '&'
    if (new RegExp('([?&])' + key + '=').test(url)) {
      return url
    }
    return url + separator + key + '=' + encodeURIComponent(value)
  }

  var iframeUrl = withParam(withParam(baseUrl, 'mode', 'widget'), 'lang', language)

  var root = document.createElement('div')
  root.setAttribute('id', 'schwoerer-chat-widget-root')
  root.style.position = 'fixed'
  root.style.right = '20px'
  root.style.bottom = '20px'
  root.style.zIndex = '999999'
  root.style.fontFamily = "'Segoe UI', Tahoma, sans-serif"

  var button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-label', title)
  button.textContent = language === 'de' ? 'Chat starten' : 'Open chat'
  button.style.border = '0'
  button.style.borderRadius = '999px'
  button.style.padding = '12px 18px'
  button.style.background = '#23433e'
  button.style.color = '#fff'
  button.style.cursor = 'pointer'
  button.style.boxShadow = '0 8px 22px rgba(0,0,0,.25)'
  button.style.fontSize = '14px'

  var panel = document.createElement('div')
  panel.style.display = 'none'
  panel.style.width = 'min(420px, calc(100vw - 24px))'
  panel.style.height = 'min(720px, calc(100vh - 32px))'
  panel.style.background = '#fff'
  panel.style.borderRadius = '16px'
  panel.style.overflow = 'hidden'
  panel.style.boxShadow = '0 18px 40px rgba(0,0,0,.3)'
  panel.style.border = '1px solid rgba(0,0,0,.08)'

  var bar = document.createElement('div')
  bar.style.display = 'flex'
  bar.style.alignItems = 'center'
  bar.style.justifyContent = 'space-between'
  bar.style.padding = '10px 12px'
  bar.style.background = '#1c2b27'
  bar.style.color = '#fff'

  var label = document.createElement('strong')
  label.textContent = title
  label.style.fontSize = '14px'

  var close = document.createElement('button')
  close.type = 'button'
  close.textContent = language === 'de' ? 'Schliessen' : 'Close'
  close.style.border = '0'
  close.style.borderRadius = '999px'
  close.style.padding = '6px 10px'
  close.style.background = 'rgba(255,255,255,.15)'
  close.style.color = '#fff'
  close.style.cursor = 'pointer'

  var iframe = document.createElement('iframe')
  iframe.src = iframeUrl
  iframe.title = title
  iframe.loading = 'lazy'
  iframe.referrerPolicy = 'strict-origin-when-cross-origin'
  iframe.style.width = '100%'
  iframe.style.height = 'calc(100% - 48px)'
  iframe.style.border = '0'
  iframe.allow = 'clipboard-read; clipboard-write'

  close.addEventListener('click', function () {
    panel.style.display = 'none'
    button.style.display = 'inline-block'
  })

  button.addEventListener('click', function () {
    panel.style.display = 'block'
    button.style.display = 'none'
  })

  bar.appendChild(label)
  bar.appendChild(close)
  panel.appendChild(bar)
  panel.appendChild(iframe)

  root.appendChild(button)
  root.appendChild(panel)
  document.body.appendChild(root)
})()
