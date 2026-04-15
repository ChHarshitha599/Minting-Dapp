export const checkDuplicateCID = async (cid: string): Promise<boolean> => {
  const API = "http://localhost:4000";
  const res = await fetch(`${API}/minted-cids/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cid }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  return data.duplicate === true;
};