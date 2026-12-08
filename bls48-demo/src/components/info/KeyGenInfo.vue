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
    <p>The public key is the G2 base point multiplied by the private key. The first time this is done, the
        page builds a precomputed table of multiples of the base point, which takes a second or two; after
        that a new public key is derived in a few milliseconds, because each multiplication mostly just
        looks up and adds entries from the table.</p>
    <p>This fixed-base precomputation is a standard technique: elliptic curve libraries commonly keep a table
        of multiples of their base point, and some, such as OpenSSL and libsecp256k1, include tables computed
        ahead of time in their code. The library used here (noble-curves) builds its table the first time it is
        needed. For BLS48-581 the table holds 8,448 G2 points and uses about 20 MB of browser memory: G2
        points have coordinates in a degree 8 extension field, so each one is much larger and slower to compute
        with than a point on a smaller curve. The table depends only on the public base point, so it reveals
        nothing about your private key.</p>
    <p>The private key is used during document signing and the public key is included in our
        &quot;signature bundle&quot; to enable verification of the signature.</p>
</template>
