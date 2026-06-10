export async function adminAction(payload: Record<string, unknown>) {
  const response = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || result.success === false) {
    throw new Error(result.error || "Admin action failed.");
  }
  return result;
}
