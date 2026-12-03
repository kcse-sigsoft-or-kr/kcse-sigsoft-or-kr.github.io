document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const text = document.getElementById(btn.dataset.copy).textContent;
    const label = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'BibTeX 복사됨'; }
    catch (e) { btn.textContent = '복사하지 못했습니다. 아래에서 직접 선택하세요'; }
    setTimeout(() => { btn.textContent = label; }, 2000);
  });
});
