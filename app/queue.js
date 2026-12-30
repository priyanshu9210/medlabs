export async function queueAPI(method = "GET", data, path = "/api/requests") {
  const headers = {};
  if (data) headers["Content-Type"] = "application/json";
  if (/^\/api\/(staff|publish)/.test(path))
    headers["x-branch-key"] = sessionStorage.getItem("staffKey") || "";
  const response = await fetch(path, {
    method,
    cache: "no-store",
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    throw Object.assign(new Error(error || "Service unavailable"), {
      status: response.status,
    });
  }
  return response.json();
}
