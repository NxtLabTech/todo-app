import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const token = () => localStorage.getItem('token');
const auth  = () => ({ headers: { Authorization: `Bearer ${token()}` } });

// A 401 on a request that carried the token means the saved session no longer
// works, usually because the access token has expired. Sign the user out and
// open the login page. Otherwise they stay on the todo page and every action
// fails. The login form sends no token, so a 401 for a wrong password is left
// to the login page.
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('email');
      window.location.assign('/login?expired=1');
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const loginUser    = (email, password)            =>
  axios.post(`${API}/auth/login`,    { email, password });

export const registerUser = (username, email, password)  =>
  axios.post(`${API}/auth/register`, { full_name: username, email, password });

// ── Todos (all require JWT) ───────────────────────────────────
const T = `${API}/todos/`;

export const getAllTodos     = ()                  => axios.get(T, auth());
export const createTodo     = (title, description)=> axios.post(T, { title, description }, auth());
export const updateTodo     = (id, data)          => axios.patch(`${API}/todos/${id}`, data, auth());
export const toggleComplete = (id)                => axios.patch(`${API}/todos/${id}/complete`, {}, auth());
export const deleteTodo     = (id)                => axios.delete(`${API}/todos/${id}`, auth());
export const summarizeTodos = ()                  => axios.post(`${API}/todos/summarize`, {}, auth());
