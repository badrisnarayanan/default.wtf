// Shows the address the extension would open for the service and account just picked.
const board = document.querySelector('.board');
const address = board.querySelector('.address');

board.addEventListener('change', ({ target }) => {
  address.className = `address ${target.dataset.account}`;
  address.querySelector('span').textContent = target.closest('.route').dataset.host;
  // The first account is Google's own default, so the extension leaves that address as it is.
  address.querySelector('b').textContent = target.value === '0' ? '' : `?authuser=${target.value}`;
});

// Plays the demo in place. YouTube is only contacted once someone clicks, and the link still works without scripts.
const video = document.querySelector('.watch a');

video.addEventListener('click', (event) => {
  event.preventDefault();
  const player = document.createElement('iframe');
  player.src = 'https://www.youtube-nocookie.com/embed/FcIofI8ozd0?autoplay=1&rel=0';
  player.title = 'Demo video of Default Account+ for Google';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen = true;
  video.replaceWith(player);
});
