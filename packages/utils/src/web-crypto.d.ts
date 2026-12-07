// utils deliberately has neither DOM nor Node types, so declare just the Web Crypto
// API it uses. It exists in browsers, Node (>= 19) and edge runtimes.
declare const crypto: {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
};
