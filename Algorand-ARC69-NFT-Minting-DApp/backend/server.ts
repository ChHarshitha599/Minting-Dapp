/// <reference types="node" />
// use CommonJS-style imports for ts-node without esModuleInterop
const express = require("express");
const cors = require("cors");
// import only types so TS can understand req/res shapes
import type { Request, Response } from "express";

const app = express();
app.use(cors());
app.use(express.json());

type Listing = {
  id: string; // e.g. `${assetId}-${sellerAddr}`
  assetId: number;
  sellerAddr: string;
  priceInAlgos: number;
  escrowAddress: string;
  programBase64: string; // compiled program bytes
};

const listings: Listing[] = [];

// Track minted IPFS CIDs so the same artwork cannot be minted again by any account
const mintedCids = new Set<string>();

// Track image perceptual hashes for similarity detection
const imageHashes = new Map<string, { cid: string; hash: string }>();

// Check if a CID was already used for minting (duplicate content not allowed)
app.post("/minted-cids/check", (req: Request, res: Response) => {
  const { cid } = (req.body || {}) as { cid?: string };
  if (!cid || typeof cid !== "string") {
    res.status(400).json({ duplicate: false });
    return;
  }
  const duplicate = mintedCids.has(cid.trim());
  res.json({ duplicate });
});

// Register a CID after successful mint (called by frontend after createAsset succeeds)
app.post("/minted-cids", (req: Request, res: Response) => {
  const { cid } = (req.body || {}) as { cid?: string };
  if (!cid || typeof cid !== "string") {
    res.status(400).json({ error: "cid required" });
    return;
  }
  mintedCids.add(cid.trim());
  res.status(201).json({ ok: true });
});

// Check for similar images using perceptual hashing
app.post("/image-hashes/check", (req: Request, res: Response) => {
  const { newHash, cid } = (req.body || {}) as { newHash?: string; cid?: string };
  
  if (!newHash || typeof newHash !== "string") {
    res.status(400).json({ isSimilar: false });
    return;
  }

  // Check against all existing hashes
  const entries = Array.from(imageHashes.entries());
  for (let i = 0; i < entries.length; i++) {
    const [existingCid, data] = entries[i];
    
    // Skip self-comparison if this is the same CID
    if (cid && existingCid === cid) {
      continue;
    }

    const similarity = calculateSimilarity(newHash, data.hash);
    if (similarity >= 85) { // 85% similarity threshold
      return res.json({
        isSimilar: true,
        similarityPercentage: similarity,
        existingCid,
        existingHash: data.hash
      });
    }
  }

  res.json({ isSimilar: false });
});

// Save image hash after successful mint
app.post("/image-hashes", (req: Request, res: Response) => {
  const { cid, hash } = (req.body || {}) as { cid?: string; hash?: string };
  
  if (!cid || !hash || typeof cid !== "string" || typeof hash !== "string") {
    res.status(400).json({ error: "cid and hash required" });
    return;
  }

  imageHashes.set(cid.trim(), { cid: cid.trim(), hash: hash.trim() });
  res.status(201).json({ ok: true });
});

// Helper function to calculate similarity between two hashes
function calculateSimilarity(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) {
    return 0;
  }

  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }

  const maxDistance = hash1.length;
  return Math.round(((maxDistance - distance) / maxDistance) * 100);
}

// Create listing (after escrow compiled on frontend)
app.post("/listings", (req: Request, res: Response) => {
  const { assetId, sellerAddr, priceInAlgos, escrowAddress, programBase64 } =
    req.body as Omit<Listing, "id">;

  const id = `${assetId}-${sellerAddr}`;
  const existingIndex = listings.findIndex((l) => l.id === id);
  const listing: Listing = {
    id,
    assetId,
    sellerAddr,
    priceInAlgos,
    escrowAddress,
    programBase64,
  };
  if (existingIndex >= 0) listings[existingIndex] = listing;
  else listings.push(listing);

  res.json(listing);
});

// Get all active listings
app.get("/listings", (_req: Request, res: Response) => {
  res.json(Array.isArray(listings) ? listings : []);
});

// Remove a listing (e.g. after a successful purchase)
app.delete("/listings/:id", (req: Request, res: Response) => {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] ?? "" : (raw ?? "");
  let decoded = id;
  if (decoded) {
    try {
      decoded = decodeURIComponent(decoded);
    } catch (_) {
      // use raw id if decode fails
    }
  }
  const idx = listings.findIndex((l) => l.id === decoded);
  if (idx >= 0) {
    listings.splice(idx, 1);
    res.status(204).send();
  } else {
    res.status(404).json({ error: "Listing not found" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Listings backend running on http://localhost:${PORT}`);
});