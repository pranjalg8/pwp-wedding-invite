// Observe the road, not the skyline. The car is parked by default without JS.
(() => {
  const drive = document.querySelector('.drive');
  if (!drive || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const road = document.createElement('i');
  road.className = 'road';
  drive.append(road);
  drive.classList.add('waiting');
  const watcher = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    watcher.disconnect();
    await Promise.allSettled([...drive.querySelectorAll('img')].map(img => img.decode()));
    drive.classList.add('in');
    drive.classList.remove('waiting');
  });
  watcher.observe(road);
})();
