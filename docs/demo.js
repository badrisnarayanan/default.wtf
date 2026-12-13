// Shows the address the extension would open for the service and account just picked.
const board = document.querySelector('.board');
const address = board.querySelector('.address');

board.addEventListener('change', ({ target }) => {
  address.className = `address ${target.dataset.account}`;
  address.querySelector('span').textContent = target.closest('.route').dataset.host;
  // The first account is Google's own default, so the extension leaves that address as it is.
  address.querySelector('b').textContent = target.value === '0' ? '' : `?authuser=${target.value}`;
});
