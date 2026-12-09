// روابط الصفحات القانونية في أسفل التطبيق (HTML عادي، بلا تغيير في App.tsx)
const links: [string, string][] = [
  ['/privacy.html', 'سياسة الخصوصية'],
  ['/terms.html', 'الشروط والأحكام'],
  ['/about.html', 'من نحن'],
  ['/contact.html', 'اتصل بنا'],
  ['/en/about.html', 'English'],
];
if (!document.querySelector('.legal-links')) {
  const nav = document.createElement('nav');
  nav.className = 'legal-links';
  nav.setAttribute('aria-label', 'روابط قانونية');
  for (const [href, text] of links) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    nav.appendChild(a);
  }
  document.body.appendChild(nav);
}
