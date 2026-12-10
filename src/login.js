async function send(e) {
    e.preventDefault();
    const u = document.getElementById('usuario').value;
    const p = document.getElementById('senha').value; 

    window.__TAURI__.core.invoke('auth', {
        user: u,
        pss: p
    })
}

window.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', send);
})