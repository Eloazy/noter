use crate::service::{ api::post, keyring::save, keyring::register };

/* neeed create another command to try auto login
 * if false return 0 to frontend and stay the login page
 * if true -> return 1 to frontend and auto skip
 * in frontend after skipped test credential, if false auto-login
 * if false return to login page, if true save the new credential
*/

#[tauri::command]
pub async fn auth(user: String, pss: String) {
	let url = "https://www3.unaerp.br/aluno/rs/aluno-online".to_string();
	let content = "application/x-www-form-urlencoded; charset=UTF-8".to_string();

	let user_credential = format!("usuario={}&senha={}", user, pss).to_string();
	
	let response = post(url, content, user_credential, "post".to_string()).await;

	match response {
		Ok(d) => {
			// send the uss + pss and credential separatelly
		}
		Err(e) => {
			println!("{}", e); // error return
		}
	}
}