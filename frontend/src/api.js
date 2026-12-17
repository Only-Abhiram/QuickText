
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api/rooms${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not connect to QuickText. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong. Please try again.");
    error.code = data.code;
    error.status = response.status;
    throw error;
  }
  return data;
}

export const createRoom = () => request("", { method: "POST" });
export const getRoom = (code) => request(`/${encodeURIComponent(code)}`);
export const saveRoom = (code, texts, version) =>
  request(`/${encodeURIComponent(code)}`, {
    method: "PUT",
    body: JSON.stringify({ texts, version }),
  });
