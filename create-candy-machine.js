import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCandyMachine as mplCoreCandyMachine} from '@metaplex-foundation/mpl-core-candy-machine'
import { generateSigner, publicKey, keypairIdentity, some, sol, TransactionBuilder } from '@metaplex-foundation/umi'
import secret from './my-wallet.json' with { type: 'json' };
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';




const umi = createUmi('https://api.devnet.solana.com').use(mplCoreCandyMachine());

const secretKey = new Uint8Array(secret);
const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);

umi.use(keypairIdentity(keypair))

const collectionMint = publicKey('AbkEFsQcTwKenoRg7chT6NBhCUqAuSpRub3XjEvw94yL');
const candyMachine = generateSigner(umi)

const createIx = await create(umi, {
  candyMachine,
  collection: collectionMint,
  collectionUpdateAuthority: umi.identity,
  itemsAvailable: 1000,
  authority: umi.identity.publicKey,
  isMutable: false,
  configLineSettings: some({
    prefixName: 'NFT #',
    nameLength: 5,
    prefixUri: 'https://your-meta/',
    uriLength: 20,
    isSequential: true,
  }),
})

await createIx.sendAndConfirm(umi)
console.log('✅ Candy Machine Created:', candyMachine.publicKey.toString());