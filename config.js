window.LABCD_API_URL =
  window.LABCD_API_URL ||
  (["localhost", "127.0.0.1", ""].includes(window.location.hostname)
    ? "http://127.0.0.1:8000/api"
    : "https://labcd-api.onrender.com/api");
