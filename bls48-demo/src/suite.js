// Ciphersuite shared by every component of this demo: core BBS over the
// BLS48-581 curve, SHAKE-256 expansion, SVDW hash to G1. This suite is an
// experimental extension and is not in any BBS draft.
import {API_ID_BBS_BLS48_SHAKE, getSuite} from '@grottonetworking/bbs-signatures';

export const API_ID = API_ID_BBS_BLS48_SHAKE;
const suite = getSuite(API_ID);
export const CIPHERSUITE_ID = suite.ciphersuite_id;
export const POINT_LENGTH = suite.POINT_LENGTH; // compressed G1, bytes
export const SCALAR_LENGTH = suite.SCALAR_LENGTH; // bytes
export const R_ORDER = suite.rPrimeOrder;

// Runs fn and returns its result with the elapsed time in milliseconds.
export async function timed(fn) {
  const start = performance.now();
  const result = await fn();
  return {result, ms: performance.now() - start};
}

// The library computes on the main thread, so give the browser a frame to
// paint a "working" state before a long computation starts.
export function letBrowserPaint() {
  return new Promise(resolve =>
    requestAnimationFrame(() => setTimeout(resolve, 0)));
}

// Bundles carry the ciphersuite so that a bundle from another demo (such as
// the BLS12-381 one) is reported clearly instead of just failing.
export function checkCiphersuite(bundle) {
  if(bundle.ciphersuite && bundle.ciphersuite !== CIPHERSUITE_ID) {
    throw new Error(`Bundle uses ciphersuite ${bundle.ciphersuite}, ` +
      `this demo uses ${CIPHERSUITE_ID}.`);
  }
}

export function formatMs(ms) {
  return ms < 10 ? ms.toFixed(1) + ' ms' : Math.round(ms) + ' ms';
}
