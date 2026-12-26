export async function request(path, method = "GET", data) {
  const response = await fetch("/api/" + path, {
    method,
    headers: {
      "X-Kitchen": "1",
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("Kitchen API unavailable.");
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}
