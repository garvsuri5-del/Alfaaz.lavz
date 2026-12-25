const originalFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof Request ? input.url : "";
  if (url.includes("/api/")) {
    return new Response(JSON.stringify({ allowed: true, country: "IN", ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  return originalFetch(input, init);
};
