use crate::service::{ 
	api::post,
	keyring::save,
	keyring::register
};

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