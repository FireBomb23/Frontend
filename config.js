/*
 * O que é: Configuração do endereço base da API (backend Django) usado pelo frontend.
 * Para a defesa: Permite que o mesmo código funcione em desenvolvimento local (127.0.0.1:8000)
 * e em produção (Render), sem alterar o resto dos ficheiros JS; basta definir window.LABCD_API_URL
 * antes de carregar os scripts ou deixar a deteção automática pelo hostname.
 */

window.LABCD_API_URL =
  window.LABCD_API_URL ||
  (["localhost", "127.0.0.1", ""].includes(window.location.hostname)
    ? "http://127.0.0.1:8000/api"
    : "https://labcd-api.onrender.com/api");
