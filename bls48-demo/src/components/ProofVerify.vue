<script setup>
import { ref } from 'vue';
import { proofVerify, messages_to_scalars, prepareGenerators, hexToBytes, numUndisclosed } from '@grottonetworking/bbs-signatures';
import { API_ID, timed, letBrowserPaint, formatMs, checkCiphersuite } from '../suite.js';
import IconInfo from './icons/IconInfo.vue';
import ProofVerifyInfo from './info/ProofVerifyInfo.vue';

const props = defineProps(['proofBundleString']);

let proofBundleText = ref("");
let proofBundle = ref({});
let verifiedText = ref("?");
let verifyMs = ref(null);
let busy = ref(false);
let errorText = ref("");

async function verifyProof() {
    verifiedText.value = "?";
    verifyMs.value = null;
    errorText.value = "";
    busy.value = true;
    await letBrowserPaint();
    try {
        checkCiphersuite(proofBundle.value);
        // Need to convert messages to octets!
        let te = new TextEncoder();
        let disclosedMsgs = proofBundle.value.disclosedMsgs;
        let disclosedMsgsOctets = disclosedMsgs.map(msg => te.encode(msg));
        let proof = hexToBytes(proofBundle.value.proof);
        let headerBytes = hexToBytes(proofBundle.value.header);
        let pk_bytes = hexToBytes(proofBundle.value.pk);
        let ph = hexToBytes(proofBundle.value.ph);
        let U = numUndisclosed(proof, API_ID);
        if (U === false) {
            verifiedText.value = "false";
            errorText.value = "The proof value is malformed for this ciphersuite.";
            return;
        }
        const { result, ms } = await timed(async () => {
            let disclosedMsgScalars = await messages_to_scalars(disclosedMsgsOctets, API_ID);
            let L = U + disclosedMsgScalars.length;
            let gens = await prepareGenerators(L + 1, API_ID);
            return proofVerify(pk_bytes, proof, headerBytes, ph, disclosedMsgScalars,
                proofBundle.value.disclosedIndexes, gens, API_ID);
        });
        verifiedText.value = result.toString();
        verifyMs.value = ms;
    } catch (error) {
        errorText.value = `Problem verifying proof: ${error.message ?? error}`;
        console.log(error);
    } finally {
        busy.value = false;
    }
}

function processProofBundleText() {
    errorText.value = "";
    try {
        proofBundle.value = JSON.parse(proofBundleText.value);
    } catch {
        errorText.value = "Could not parse the proof bundle JSON.";
        proofBundle.value = {};
    }
    verifiedText.value = "?";
    verifyMs.value = null;
}

function useLocalProof() {
    proofBundleText.value = props.proofBundleString;
    processProofBundleText();
}
</script>

<template>
    <div class="card">
        <div class="card-header space-between">
            <h4>Proof Verification</h4><button type="button" class="btn text-nowrap" data-bs-toggle="modal"
                data-bs-target="#proofVerifyModal">
                <IconInfo />
            </button>
        </div>

        <div class="card-body">
            <form>
                <div class="mb-3">
                    <div class="space-between mb-1">
                        <label for="proofBundleText" class="form-label">Proof Bundle JSON</label>
                        <button type="button" class="btn btn-outline-secondary btn-small" @click="useLocalProof">Use
                            above proof</button>
                    </div>
                    <textarea class="form-control mb-1" v-model="proofBundleText" id="proofBundleText"
                        rows="3"></textarea>
                    <button type="button" class="btn btn-primary" @click="processProofBundleText">Process JSON</button>
                </div>
            </form>
            <div v-if="errorText" class="alert alert-danger">{{ errorText }}</div>
            <div id="VerifySection">
                <button type="button" class="btn btn-secondary" @click="verifyProof" :disabled="busy">
                    <span v-if="busy" class="spinner-border spinner-border-sm" role="status"></span>
                    Verify Proof</button>
                <h3>Verified = {{ verifiedText }}</h3>
                <span v-if="verifyMs !== null" class="badge text-bg-light ms-2">in {{ formatMs(verifyMs) }}</span>
            </div>
        </div>
    </div>
    <!-- Modal -->
    <div class="modal fade" id="proofVerifyModal" tabindex="-1" aria-labelledby="proofVerifyModalLabel"
        aria-hidden="true">
        <div class="modal-dialog modal-dialog-scrollable modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h1 class="modal-title fs-5" id="proofVerifyModalLabel">Proof Verification</h1>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <ProofVerifyInfo />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
#VerifySection {
    display: flex;
    align-items: center;
}

#VerifySection button {
    margin-right: 1em
}
</style>
