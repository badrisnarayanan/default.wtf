// Firefox only returns promises from `browser`; its `chrome` namespace expects callbacks.
export const api = globalThis.browser ?? globalThis.chrome;
