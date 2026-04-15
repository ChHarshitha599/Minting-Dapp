import algosdk from "algosdk";
import peraWallet from "./peraWallet";

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

// Fixed-price NFT escrow TEAL template with a setup path.
//
// Buy group (GroupSize=2):
// - Group[0]: Payment buyer -> seller
// - Group[1]: ASA transfer escrow -> buyer
//
// Setup group (GroupSize=2):
// - Group[0]: Payment seller -> escrow (fund min balance + fees)
// - Group[1]: ASA opt-in (escrow -> escrow, amount 0)
const NFT_ESCROW_TEAL_TEMPLATE = `
#pragma version 6

global GroupSize
int 2
==
bz fail

// Prevent rekeying in either txn
gtxn 0 RekeyTo
global ZeroAddress
==
gtxn 1 RekeyTo
global ZeroAddress
==
&&
bz fail

// Branch on the receiver of gtxn 0:
// - If receiver is the seller -> BUY path
// - Else -> SETUP path (seller funds escrow + escrow opts-in)
gtxn 0 Receiver
addr {SELLER_ADDR}
==
bnz buy

// --- SETUP path ---
// gtxn 0: payment from seller -> escrow
gtxn 0 TypeEnum
int pay
==
gtxn 0 Sender
addr {SELLER_ADDR}
==
&&
gtxn 0 Receiver
txn Sender
==
&&
// gtxn 1: escrow opt-in (axfer 0 to itself)
gtxn 1 TypeEnum
int axfer
==
&&
gtxn 1 Sender
txn Sender
==
&&
gtxn 1 XferAsset
int {ASSET_ID}
==
&&
gtxn 1 AssetReceiver
txn Sender
==
&&
gtxn 1 AssetAmount
int 0
==
&&
return

// --- BUY path ---
buy:
// gtxn 0: payment buyer -> seller (amount >= fixed price)
gtxn 0 TypeEnum
int pay
==
gtxn 0 Amount
int {PRICE_MICROS}
>=
&&
gtxn 0 Receiver
addr {SELLER_ADDR}
==
&&
// gtxn 1: asset transfer escrow -> buyer (amount 1)
gtxn 1 TypeEnum
int axfer
==
&&
gtxn 1 Sender
txn Sender
==
&&
gtxn 1 XferAsset
int {ASSET_ID}
==
&&
gtxn 1 AssetAmount
int 1
==
&&
gtxn 1 AssetReceiver
gtxn 0 Sender
==
&&
return

fail:
int 0
return
`;

// Build final TEAL source for a specific listing
function buildNftEscrowTeal(params: {
  assetId: number;
  sellerAddr: string;
  priceMicroAlgos: number;
}) {
  return NFT_ESCROW_TEAL_TEMPLATE
    .replaceAll("{ASSET_ID}", String(params.assetId))
    .replaceAll("{SELLER_ADDR}", params.sellerAddr)
    .replaceAll("{PRICE_MICROS}", String(params.priceMicroAlgos));
}
export const algodClient = new algosdk.Algodv2("", "https://testnet-api.algonode.cloud", "");

export async function createAsset(form: Record<string, any>, account: string) {
  const params = await algodClient.getTransactionParams().do();

  const txn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
    sender: account,
    total: BigInt(form.total * (10 ** Number(form.decimals))),
    decimals: Number(form.decimals),
    assetName: form.assetName,
    unitName: form.unitName,
    assetURL: form.url,
    defaultFrozen: Boolean(form.defaultFrozen ?? false),
    manager: form.manager || account,
    reserve: form.reserve || undefined,
    freeze: form.freeze || undefined,
    clawback: form.clawback || undefined,
    suggestedParams: params,
  });

  const txnGroup = [{ txn, signers: [account] }];
  const signedTxns = await peraWallet.signTransaction([txnGroup]);
  const { txid } = await algodClient.sendRawTransaction(signedTxns).do();

  await waitForConfirmation(algodClient, txid, 4);

  const ptx = await algodClient.pendingTransactionInformation(txid).do();
  return Number(ptx.assetIndex);
}

async function waitForConfirmation(client: algosdk.Algodv2, txid: string, timeout: number) {
  const status = await client.status().do();
  let currentRound =
    (typeof status.lastRound === "bigint" ? Number(status.lastRound) : status.lastRound) + 1;

  while (timeout-- > 0) {
    const pendingInfo = await client.pendingTransactionInformation(txid).do();
    if (pendingInfo.confirmedRound) return pendingInfo;
    await client.statusAfterBlock(currentRound++).do();
  }

  throw new Error(`Transaction ${txid} not confirmed within timeout`);
}
export async function transferAsset(
  from: string,
  to: string,
  assetId: number,
  amount: number = 1
) {
  const params = await algodClient.getTransactionParams().do();

  const txn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: from,
    receiver: to,
    assetIndex: assetId,
    amount,
    suggestedParams: params,
  });

  const txnGroup = [{ txn, signers: [from] }];

  const signed = await peraWallet.signTransaction([txnGroup]);
  // make sure the user actually approved the transaction
  if (!signed || signed.length === 0 || !signed[0]) {
    throw new Error("Asset transfer signing cancelled or empty transaction group");
  }
  const { txid } = await algodClient.sendRawTransaction(signed).do();
  await waitForConfirmation(algodClient, txid, 4);
  return txid;
}
export async function createNftListingEscrow(params: {
  assetId: number;
  sellerAddr: string;
  priceInAlgos: number;
}) {
  const priceMicroAlgos = Math.round(params.priceInAlgos * 1_000_000);

  const tealSource = buildNftEscrowTeal({
    assetId: params.assetId,
    sellerAddr: params.sellerAddr,
    priceMicroAlgos,
  });

  const compileRes = await algodClient.compile(tealSource).do();
  // compileRes.result is base64 program bytes, compileRes.hash is escrow address
  const programBytes = base64ToBytes(compileRes.result);
  const escrowAddress = compileRes.hash as string;

  return {
    escrowAddress,
    programBytes,
    tealSource, // optional, for debugging
  };
}

export const ESCROW_SETUP_FUNDING_MICROALGOS = 300_000; // 0.3 ALGO (min balance + cushion)

/**
 * One-time escrow initialization:
 * - Funds the escrow account from the seller
 * - Opts the escrow into the ASA so it can receive the NFT
 *
 * This is a 2-txn atomic group:
 *  - [0] pay seller -> escrow (signed by seller in Pera)
 *  - [1] axfer escrow -> escrow amount 0 (signed by LogicSig)
 */
export async function initializeNftListingEscrow(params: {
  sellerAddr: string;
  assetId: number;
  programBytes: Uint8Array;
  fundingMicroAlgos?: number;
}) {
  const { sellerAddr, assetId, programBytes } = params;
  const fundingMicroAlgos = params.fundingMicroAlgos ?? ESCROW_SETUP_FUNDING_MICROALGOS;

  const suggested = await algodClient.getTransactionParams().do();
  const lsig = new algosdk.LogicSigAccount(programBytes);
  const escrowAddr = lsig.address();

  // Fee pooling: put both fees on the payment txn and set axfer fee to 0
  const payTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
    sender: sellerAddr,
    receiver: escrowAddr,
    amount: fundingMicroAlgos,
    suggestedParams: { ...suggested, flatFee: true, fee: 2000 },
  });

  const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: escrowAddr,
    receiver: escrowAddr,
    assetIndex: assetId,
    amount: 0,
    suggestedParams: { ...suggested, flatFee: true, fee: 0 },
  });

  const txns = [payTxn, optInTxn];
  algosdk.assignGroupID(txns);

  const txnGroup = [
    { txn: txns[0], signers: [sellerAddr] },
    { txn: txns[1], signers: [] }, // LogicSig signs this
  ];

  const signedFromWallet = await peraWallet.signTransaction([txnGroup]);
  if (!signedFromWallet || signedFromWallet.length === 0 || !signedFromWallet[0]) {
    throw new Error("Escrow initialization signing cancelled or returned empty transaction group");
  }
  const signedPay = signedFromWallet[0];

  const signedOptIn = algosdk.signLogicSigTransactionObject(txns[1], lsig).blob;
  const signedGroup = [signedPay, signedOptIn];

  const { txid } = await algodClient.sendRawTransaction(signedGroup).do();
  await waitForConfirmation(algodClient, txid, 4);
  return { txid, escrowAddr };
}

export async function isOptedInToAsset(account: string, assetId: number) {
  try {
    const info = await algodClient.accountAssetInformation(account, assetId).do();
    // algosdk types use camelCase, but API response may also contain raw keys
    return Boolean((info as any)?.assetHolding || (info as any)?.["asset-holding"]);
  } catch (e: any) {
    // Algod returns 404 if not opted-in
    if (String(e?.message || "").includes("404")) return false;
    return false;
  }
}

/** Returns the ASA balance for an account (0 if not opted in). */
export async function getAccountAssetBalance(account: string, assetId: number): Promise<number> {
  try {
    const info = await algodClient.accountAssetInformation(account, assetId).do();
    const holding = (info as any)?.assetHolding ?? (info as any)?.["asset-holding"];
    if (!holding) return 0;
    const amount = holding.amount ?? holding["amount"];
    return typeof amount === "bigint" ? Number(amount) : Number(amount || 0);
  } catch (e: any) {
    if (String(e?.message || "").includes("404")) return 0;
    return 0;
  }
}

export async function optInToAsset(account: string, assetId: number) {
  const suggested = await algodClient.getTransactionParams().do();
  const txn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: account,
    receiver: account,
    assetIndex: assetId,
    amount: 0,
    suggestedParams: suggested,
  });

  const txnGroup = [{ txn, signers: [account] }];
  const signed = await peraWallet.signTransaction([txnGroup]);
  const { txid } = await algodClient.sendRawTransaction(signed).do();
  await waitForConfirmation(algodClient, txid, 4);
  return txid;
}
export async function buyNftListing(params: {
  buyerAddr: string;
  sellerAddr: string;
  assetId: number;
  priceInAlgos: number;
  programBytes: Uint8Array; // from createNftListingEscrow
}) {
  const { buyerAddr, sellerAddr, assetId, priceInAlgos, programBytes } = params;
  const priceMicroAlgos = Math.round(priceInAlgos * 1_000_000);

  const suggested = await algodClient.getTransactionParams().do();

  // 1) Payment: buyer -> seller
  const payTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
    sender: buyerAddr,
    receiver: sellerAddr,
    amount: priceMicroAlgos,
    suggestedParams: suggested,
  });

  // 2) Asset transfer: escrow -> buyer (LogicSig account)
  const lsig = new algosdk.LogicSigAccount(programBytes);
  const escrowAddr = lsig.address();

  const axferTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: escrowAddr,
    receiver: buyerAddr,
    assetIndex: assetId,
    amount: 1,
    suggestedParams: suggested,
  });

  const txns = [payTxn, axferTxn];
  algosdk.assignGroupID(txns);

  // Pera signs only buyer payment
  const txnGroup = [
    { txn: txns[0], signers: [buyerAddr] },
    { txn: txns[1], signers: [] }, // LogicSig signs this
  ];

  const signedFromWallet = await peraWallet.signTransaction([txnGroup]);
  if (!signedFromWallet || signedFromWallet.length === 0 || !signedFromWallet[0]) {
    throw new Error("Purchase signing cancelled or empty transaction group");
  }
  const signedPay = signedFromWallet[0];

  const signedAxfer = algosdk.signLogicSigTransactionObject(txns[1], lsig).blob;

  const signedGroup = [signedPay, signedAxfer];

  const { txid } = await algodClient.sendRawTransaction(signedGroup).do();
  await waitForConfirmation(algodClient, txid, 4);
  return txid;
}