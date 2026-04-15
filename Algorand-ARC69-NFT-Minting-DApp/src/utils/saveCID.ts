const API = "http://localhost:4000";

export const saveCID = async (cid: string) => {
  await fetch(`${API}/minted-cids`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cid }),
  });
};