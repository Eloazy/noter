use std::sync::OnceLock;

use tauri::{
	AppHandle,
	Manager,
	Emitter,

};

use crate::service::{ 
	api::post,
	keyring::save,
	keyring::remove
};

static APP_HANDLE: OnceLock<AppHandle> = OnceLock::new();

#[tauri::command]
pub async fn auth(user: String, pss: String) -> Result<bool, String> {
	let url = "https://www3.unaerp.br/aluno/rs/aluno-online".to_string();
	let content = "application/x-www-form-urlencoded; charset=UTF-8".to_string();

	let user_credential = format!("usuario={}&senha={}", user, pss).to_string();
	
	let response = post(url, content, user_credential, "post".to_string()).await;

	match response {
		Ok(d) => {
			println!("recive response from HTTP");

			let credential = d["credencial"].as_str().unwrap_or("");
			if !credential.is_empty() {
				let user_vec = format!("{}, {}", user, pss);
				
				println!("updating keyring");
				let _ = save("user_vector", &user_vec);
				let _ = save("credential", &credential);

				// redirect
				
				let app = APP_HANDLE
				    .get()
				    .ok_or_else(|| "AppHandle not initialized".to_string())?;

				let window = app
				    .get_webview_window("main")
				    .ok_or_else(|| "window main not found".to_string())?;
								
				window
				    .emit("redirect", "./main/main.html")
				    .map_err(|e| e.to_string())?;

				return Ok(true);
			}
			return Err("failed to get credential".to_string());
		}
		Err(e) => {
			println!("Error in credential auth: {}", e);
			return Err(e.to_string());
		}
	}
}

#[tauri::command]
pub fn unauth() -> Result<(), bool> {
	println!("logoff request");
	
	let x = remove("user_vector");
	let y = remove("credential");

	if x.is_ok() && y.is_ok() {
		return Ok(());
	}
	Err(false)
}

pub fn app_handle_lock(app: &AppHandle) {
	let _ = APP_HANDLE.set(app.clone());
}