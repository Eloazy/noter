window.addEventListener('DOMContentLoaded', () => {
	const logoff = document.getElementById('logoffBtn');

	logoff.addEventListener('click', async () => {
		try {
			let response = await window.__TAURI__.core.invoke('unauth')	

			console.log('Logged off')
			window.location.href = '../index.html'
		} catch(err) {
			console.error(e)
		}
	})
})