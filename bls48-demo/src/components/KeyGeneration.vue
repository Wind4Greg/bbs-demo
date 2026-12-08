<script setup>
import { ref, computed, watch } from 'vue';
import { os2ip, hexToBytes, bytesToHex, publicFromPrivate, keyGen } from '@grottonetworking/bbs-signatures';
import { API_ID, SCALAR_LENGTH, R_ORDER, timed, letBrowserPaint, formatMs } from '../suite.js';
import IconInfo from './icons/IconInfo.vue';
import KeyGenInfo from './info/KeyGenInfo.vue';

const emit = defineEmits(['keys']);
const HEX_LENGTH = 2 * SCALAR_LENGTH;

let secretKeyHex = ref("0bd24850330ba507e5fd8fd88df33e06e2705c0257dadf8567b5dd907fec969eaa314eca15852c71341ede4802997b89ce301831bdb70df048def2d0c5bc76d4e5");
let publicKeyHex = ref("");
let deriveMs = ref(null);
let deriving = ref(false);
let firstDerivation = true;
let deriveCount = 0;

// The secret key as a scalar, or null if the hex is not a valid secret key
// (exactly HEX_LENGTH hex characters, value in 1..r-1).
let secretScalar = computed(() => {
  if (secretKeyHex.value.length !== HEX_LENGTH) {
    return null;
  }
  try {
    const sk = os2ip(hexToBytes(secretKeyHex.value));
    return (sk > 0n && sk < R_ORDER) ? sk : null;
  } catch (e) {
    return null;
  }
});

async function derivePublicKey() {
  const myCount = ++deriveCount;
  const sk = secretScalar.value;
  publicKeyHex.value = "";
  deriveMs.value = null;
  if (sk === null) {
    emit("keys", {});
    return;
  }
  // The first derivation builds a precomputed table for the G2 base point,
  // which takes a second or two; show that before blocking the page.
  if (firstDerivation) {
    deriving.value = true;
    await letBrowserPaint();
    firstDerivation = false;
  }
  const { result: publicBytes, ms } = await timed(() =>
    publicFromPrivate(hexToBytes(secretKeyHex.value), API_ID));
  deriving.value = false;
  if (myCount !== deriveCount) {
    return; // the key changed while we were working
  }
  publicKeyHex.value = bytesToHex(publicBytes);
  deriveMs.value = ms;
  emit("keys", { secretScalar: sk, publicBytes: publicBytes });
}

watch(secretKeyHex, derivePublicKey, { immediate: true });

async function generateRandomSecret() {
  let keyMaterial = window.crypto.getRandomValues(new Uint8Array(32));
  const keyInfo = new TextEncoder().encode("BBS-Demo Key Generator");
  let sk = await keyGen(keyMaterial, keyInfo, '', API_ID);
  secretKeyHex.value = bytesToHex(sk);
}

</script>

<template>
  <div class="card">
    <div class="card-header space-between">
      <h4>Key Generation</h4><button type="button" class="btn text-nowrap" data-bs-toggle="modal"
        data-bs-target="#keyGenModal">
        <IconInfo />
      </button>
    </div>

    <div class="card-body">
      <form>
        <p>Private Key in Hex ({{ HEX_LENGTH }} characters) <button type="button" class="btn btn-primary btn-sm"
            @click="generateRandomSecret">Generate Random Key</button></p>
        <input type="text" class="form-control" v-model.trim="secretKeyHex"
          :class="{ 'is-invalid': secretScalar === null }" />
        <div class="invalid-feedback">Enter exactly {{ HEX_LENGTH }} hex characters for a nonzero
          value less than the group order r.</div>
        <p>Private Key as Scalar:</p>
        <textarea class="form-control" readonly>{{ secretScalar === null ? "" : secretScalar }}</textarea>
        <p>Public Key in Hex
          <span v-if="deriving" class="text-muted">
            <span class="spinner-border spinner-border-sm" role="status"></span>
            deriving (first use builds a precomputed table)&hellip;
          </span>
          <span v-else-if="deriveMs !== null" class="badge text-bg-light">
            {{ publicKeyHex.length / 2 }} bytes, derived in {{ formatMs(deriveMs) }}
          </span>
        </p>
        <textarea class="form-control" rows="4" readonly>{{ publicKeyHex }}</textarea>
      </form>

    </div>
  </div>
  <!-- Modal -->
  <div class="modal fade" id="keyGenModal" tabindex="-1" aria-labelledby="keyGenModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-scrollable modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h1 class="modal-title fs-5" id="keyGenModalLabel">Key Generation Info</h1>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <KeyGenInfo />
        </div>
      </div>
    </div>
  </div>
</template>
