const { listen } = window.__TAURI__.event;

async function send(e) {
    e.preventDefault();
    const u = document.getElementById('usuario').value;
    const p = document.getElementById('senha').value; 

    let response = await window.__TAURI__.core.invoke('auth', {
        user: u,
        pss: p
    })

    if(response !== true) {
        console.error(response);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', send);
})

await listen("redirect", (e) => {
    window.location.href = e.payload
});