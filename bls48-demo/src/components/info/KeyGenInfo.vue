<script setup>
</script>
<template>
    <p>To sign documents you need to have a private key. For BBS signatures over BLS48-581
        this key <strong>must</strong> be 130 hexadecimal characters (0-9, a, b, c, d, e, or, f), i.e., 65 bytes,
        twice the 32 bytes used with BLS12-381. Its value must also be nonzero and less than the 518-bit
        group order <em>r</em>. You can click the <em>Generate Random Key</em> button and we will generate an
        appropriate key for you or you can enter your own.</p>
    <p>After you have entered a valid private key we will show you its value as a very large
        integer in the <em>Private Key as Scalar</em> field. In addition we will show you the corresponding
        <em>Public Key in Hex</em>. The public key is a compressed point in the group G2, which for BLS48-581
        lives over a degree 8 extension field, so it is 584 bytes long (versus 96 bytes for BLS12-381).</p>
    <p>The first public key computation builds a precomputed table for the G2 base point and takes a second
        or two; after that a new key is derived in a few milliseconds.</p>
    <p>The private key is used during document signing and the public key is included in our
        &quot;signature bundle&quot; to enable verification of the signature.</p>
</template>
