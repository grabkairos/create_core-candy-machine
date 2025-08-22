import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCandyMachine as mplCoreCandyMachine} from '@metaplex-foundation/mpl-core-candy-machine'
import { generateSigner, publicKey, keypairIdentity, some, sol, TransactionBuilder } from '@metaplex-foundation/umi'
import secret from './my-wallet.json' with { type: 'json' };

// const umi = createUmi('https://devnet.helius-rpc.com/?api-key=ef50d5d8-cc07-48a6-8ed2-5c1e312a56ee').use(mplCoreCandyMachine());
const umi = createUmi('https://api.mainnet-beta.solana.com').use(mplCoreCandyMachine());
// const umi = createUmi('https://api.devnet.solana.com').use(mplCoreCandyMachine());

const secretKey = new Uint8Array(secret);
const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);

umi.use(keypairIdentity(keypair))

// const collectionMint = publicKey('qy38Ghk12tDAbxPjPxCRoSQmU5zt2q2QGjdV9p8ksUL');
const collectionMint = publicKey('Ff8hGgdaHn5HCgsuYfKSZLQrDgY4qd7RJbuyAALfFmf6');
const candyMachine = generateSigner(umi)

const createIx = await create(umi, {
  candyMachine,
  collection: collectionMint,
  collectionUpdateAuthority: umi.identity,
  itemsAvailable: 999,
  authority: umi.identity.publicKey,
  isMutable: false,
  symbol:'FCW',
  sellersFeeBasisPoints:500,
  creators:[{address:publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE"), share:100}],
  configLineSettings: some({
    prefixName: 'fatcat#',
    nameLength: 3,
    prefixUri: 'https://gateway.lighthouse.storage/ipfs/bafybeig65anq7dbxtaora5pg5stad7eszh4ufhx2qkdhagt2im7abs2fo4/fatcat',
    uriLength: 8,
    isSequential: false,
  }),
  groups: [
    {
      label: 'base',
      guards: {
        solPayment: some({ lamports: sol(0.5), destination: publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE") })
      }
    },
    {
      label: "wl",
      guards: {
        solPayment: some({ lamports: sol(0.25), destination: publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE") }),
      }
    },
    {
      label: "100k",
      guards: {
        solPayment: some({ lamports: sol(0.325), destination: publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE") }),

      }
    },
    {
      label: "1m",
      guards: {
        solPayment: some({ lamports: sol(0.125), destination: publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE") }),

      }
    },
    {
      label: "wl500K",
      guards: {
        solPayment: some({ lamports: sol(0), destination: publicKey("GLrje9c1YXEpWFtzkQKLf2rFa9V9jLppFFHeQnAbz2pE") }),

      }
    }
  ]
})

await createIx.sendAndConfirm(umi)
console.log('✅ Candy Machine Created:', candyMachine.publicKey.toString());
