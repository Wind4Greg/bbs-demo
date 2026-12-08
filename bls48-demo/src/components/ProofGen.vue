<script setup>
import { ref } from 'vue';
import { proofGen, messages_to_scalars, prepareGenerators, hexToBytes, bytesToHex } from '@grottonetworking/bbs-signatures';
import { API_ID, CIPHERSUITE_ID, timed, letBrowserPaint, formatMs, checkCiphersuite } from '../suite.js';
import IconInfo from './icons/IconInfo.vue';
import ProofGenInfo from './info/ProofGenInfo.vue';

const props = defineProps(['sigBundle']);
const emit = defineEmits(['proof']);

let sigBundleString = ref("");
let sigBundle = ref({});
let disclosed = ref([]);
let proofBundleText = ref("");
let proofHex = ref("");
let proofMs = ref(null);
let numHidden = ref(0);
let busy = ref(false);
let errorText = ref("");

async function genProof() {
    errorText.value = "";
    busy.value = true;
    await letBrowserPaint();
    try {
        checkCiphersuite(sigBundle.value);
        // Need to convert messages to octets!
        let te = new TextEncoder();
        let messages = sigBundle.value.messages;
        let messagesOctets = messages.map(msg => te.encode(msg));
        let headerBytes = hexToBytes(sigBundle.value.header);
        let pk_bytes = hexToBytes(sigBundle.value.publicKey);
        let signature = hexToBytes(sigBundle.value.signature);
        let ph = new Uint8Array(); // Empty proof header for now
        let disclosedIndexes = [...disclosed.value];
        const { result, ms } = await timed(async () => {
            let msg_scalars = await messages_to_scalars(messagesOctets, API_ID);
            let gens = await prepareGenerators(messages.length + 1, API_ID);
            return proofGen(pk_bytes, signature, headerBytes, ph, msg_scalars,
                disclosedIndexes, gens, API_ID);
        });
        let disclosedMsgs = messages.filter((msg, i) => disclosedIndexes.includes(i));
        proofHex.value = bytesToHex(result);
        proofMs.value = ms;
        numHidden.value = messages.length - disclosedIndexes.length;
        let proofBundle = {
            ciphersuite: CIPHERSUITE_ID,
            pk: bytesToHex(pk_bytes),
            header: bytesToHex(headerBytes),
            ph: bytesToHex(ph),
            disclosedIndexes: disclosedIndexes,
            disclosedMsgs: disclosedMsgs,
            proof: bytesToHex(result)
        }
        proofBundleText.value = JSON.stringify(proofBundle, null, 2);
        emit("proof", proofBundleText.value);
    } catch (error) {
        errorText.value = `Problem generating proof: ${error.message ?? error}`;
        console.log(error);
    } finally {
        busy.value = false;
    }
}

function processSigBundleText() {
    errorText.value = "";
    disclosed.value = [];
    try {
        sigBundle.value = JSON.parse(sigBundleString.value);
    } catch {
        errorText.value = "Could not parse the signature bundle JSON.";
        sigBundle.value = {};
    }
}

function disclosedCheck(i) { // Keeps track of disclosed indices, in ascending order
    let index = disclosed.value.indexOf(i);
    if (index == -1) { // Add to disclosed indexes
        disclosed.value.push(i);
        disclosed.value.sort((a, b) => a - b);
    } else { // Remove from disclosed indices
        disclosed.value.splice(index, 1);
    }
}

function copyProof() {
    navigator.clipboard.writeText(proofBundleText.value);
}

function useLocalSig() {
    sigBundleString.value = props.sigBundle;
    processSigBundleText();
}
</script>

<template>
    <div class="card">
        <div class="card-header space-between">
            <h4>Proof Generation</h4><button type="button" class="btn text-nowrap" data-bs-toggle="modal"
                data-bs-target="#proofGenModal">
                <IconInfo />
            </button>
        </div>

        <div class="card-body">
            <form>
                <div class="mb-3">
                    <div class="space-between mb-1">
                        <label for="proofGenSigBundleText" class="form-label">Signature Bundle JSON</label>
                        <button type="button" class="btn btn-outline-secondary btn-small" @click="useLocalSig">Use above
                            signature</button>
                    </div>
                    <textarea class="form-control mb-1" v-model="sigBundleString" id="proofGenSigBundleText"
                        rows="3"></textarea>
                    <button type="button" class="btn btn-primary" @click="processSigBundleText">Process JSON</button>
                </div>
            </form>
            <form class="mb-3">
                <fieldset>
                    <legend>Messages (select to include):</legend>
                    <div v-for="(msg, index) in sigBundle.messages" class="mb-3 input-group">
                        <input type="text" class="form-control" :placeholder="msg" v-model="sigBundle.messages[index]">
                        <span class="input-group-text">
                            <input class="form-check-input" type="checkbox" :checked="disclosed.includes(index)"
                                @change="disclosedCheck(index)">
                        </span>
                    </div>
                </fieldset>
                <button type="button" class="btn btn-secondary" @click="genProof" :disabled="busy">
                    <span v-if="busy" class="spinner-border spinner-border-sm" role="status"></span>
                    Generate Proof</button>
            </form>
            <div v-if="errorText" class="alert alert-danger">{{ errorText }}</div>
            <div class="card">
                <div class="card-body">
                    <h3>Proof</h3>
                    <p v-if="proofMs !== null" class="badge text-bg-light">
                        {{ proofHex.length / 2 }} bytes ({{ numHidden }} undisclosed messages),
                        generated in {{ formatMs(proofMs) }}
                    </p>
                    <textarea class="form-control" readonly>{{ proofHex }}</textarea>
                    <div class="space-between my-2">
                        <h4>Proof Bundle</h4> <button type="button" class="btn btn-outline-secondary btn-small"
                            @click="copyProof">Copy to Clipboard</button>
                    </div>
                    <textarea class="form-control" readonly>{{ proofBundleText }}</textarea>
                </div>
            </div>
        </div>
    </div>
    <!-- Modal -->
    <div class="modal fade" id="proofGenModal" tabindex="-1" aria-labelledby="proofGenModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-scrollable modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h1 class="modal-title fs-5" id="proofGenModalLabel">Proof Generation</h1>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <ProofGenInfo />
                </div>
            </div>
        </div>
    </div>
</template>
