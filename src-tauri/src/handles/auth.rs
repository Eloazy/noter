use crate::service::api::post;

#[tauri::command]
pub async fn auth(user: String, pss: String) {
	let url = "https://www3.unaerp.br/aluno/rs/aluno-online".to_string();
	let content = "application/x-www-form-urlencoded; charset=UTF-8".to_string();

	let user_credential = format!("usuario={}&senha={}", user, pss).to_string();

	let _ = post(url, content, user_credential, "post".to_string()).await;
}