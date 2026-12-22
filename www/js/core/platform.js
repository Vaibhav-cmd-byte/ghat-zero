// DOM lookup, touch detection and saved data. Everything stored on the device goes through store.
'use strict';

const $ = (i) => document.getElementById(i),
  TOUCH = matchMedia('(pointer:coarse)').matches || /[?&]touch/.test(location.search);
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('ghat-' + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('ghat-' + k, JSON.stringify(v));
    } catch {}
  },
};
