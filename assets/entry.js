const home = new URL(document.querySelector('a[rel=home]').href)
const query = new URLSearchParams(location.search)
if (query.get('lang')?.toLowerCase().startsWith('zh') && !home.pathname.endsWith('/zh/')) {
  home.pathname += 'zh/'
}
if (query.get('lang')?.toLowerCase().startsWith('en') && home.pathname.endsWith('/zh/')) {
  home.pathname = home.pathname.slice(0,-3)
}
query.delete('lang')
home.search = query.toString()
home.hash = location.hash
location.replace(home.href)
