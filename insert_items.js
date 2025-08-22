import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { fetchCandyMachine, mplCandyMachine as mplCoreCandyMachine, addConfigLines, fetchCandyGuard} from '@metaplex-foundation/mpl-core-candy-machine'
import { generateSigner, publicKey, keypairIdentity, some, sol, TransactionBuilder } from '@metaplex-foundation/umi'
import secret from './my-wallet.json' with { type: 'json' };
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

// ---------- CONFIG ----------
const TOTAL_ITEMS = 999
const BATCH_SIZE = 20
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

// ---------- SETUP ----------

// const umi = createUmi('https://api.devnet.solana.com').use(mplCoreCandyMachine());
// const umi = createUmi('https://devnet.helius-rpc.com/?api-key=ef50d5d8-cc07-48a6-8ed2-5c1e312a56ee').use(mplCoreCandyMachine());
const umi = createUmi('https://api.mainnet-beta.solana.com').use(mplCoreCandyMachine());

const secretKey = new Uint8Array(secret);
const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);

umi.use(keypairIdentity(keypair))

const candyMachine = publicKey('5zEo8RXVTRv1AXdSEkVBncAyqXwjPmRV3x3DWj4jSC6Z');
const cm= await fetchCandyMachine(umi, candyMachine);
const cg= await fetchCandyGuard(umi, cm.mintAuthority);

console.log('🧠 Candy Machine Raw Data:', cm);
console.log('🧠 Candy Guard Raw Data:', cg);


// ---------- INSERT ITEMS ----------
        async function insertAllItems() {
            console.log('Inserting items...');
            for(let i = 0; i < TOTAL_ITEMS; i += BATCH_SIZE) {
                const batch = Array.from({ length: Math.min(BATCH_SIZE, TOTAL_ITEMS - i)}, (_, j) => {
                    const index = i + j + 1;
                    const paddedIndex = index.toString().padStart(3, '0');
                    return {
                       name: `${paddedIndex}`,              // e.g. fatcat001
                       uri: `${paddedIndex}.json`
                    }
                });
                console.log(`Inserting batch ${i + 1} of ${Math.ceil(i+BATCH_SIZE)}`);
                console.log('🧪 Debug batch:', batch);
                try {
                    await addConfigLines(umi, {
                        candyMachine,
                        index: i,
                        configLines: batch,
                    }).sendAndConfirm(umi);
                    console.log(`Batch ${i / BATCH_SIZE + 1} of ${Math.ceil(TOTAL_ITEMS / BATCH_SIZE)} inserted successfully`);
                } catch (error) {
                    console.error(`Error inserting batch ${i / BATCH_SIZE + 1}:`, error);
                    throw error;
                }
                await delay(700);
            }
            console.log(`🎉 Done inserting all ${TOTAL_ITEMS} items!`)
        }

        insertAllItems();