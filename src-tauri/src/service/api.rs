use reqwest::{ Client, Method, StatusCode, header::CONTENT_TYPE };
use crate::service::keyring::register;
use crate::handles::auth::auth;
use serde_json;
use std::future::Future;
use std::pin::Pin;

pub async fn post(
	u: String,
	c: String,
	b: String,
	m: String
) -> Result<serde_json::Value, String> {
	
	let client = Client::new();
	
	let method = match m.to_uppercase().as_str() {
		"POST" => Method::POST,
		_ => return Err("failed to reqwest post".into()),
	};

	let response = client
		.request(method, u)
		.header(CONTENT_TYPE, c)
		.body(b)
		.send()
		.await
		.map_err(|e| e.to_string())?;
	
	let status = response.status();

	let parsed_response: Result<serde_json::Value, String> = match status {
		StatusCode::OK => match response.json::<serde_json::Value>().await {
			Ok(d) => Ok(d),
			Err(e) => Err(e.to_string())
		},
		StatusCode::BAD_REQUEST => Err(response.text().await.unwrap_or_default()),
		_ => Err(format!("status unexpected: {}" , status))

	};

	parsed_response
}

#[tauri::command]
pub async fn get(attemp: u8, url: String) -> Result<serde_json::Value, String> {
	get_inner(attemp, url).await
}

fn get_inner(
	attemp: u8,
	url: String,
) -> Pin<Box<dyn Future<Output = Result<serde_json::Value, String>> + Send>> {
	Box::pin(async move {
		if attemp >= 2 {
			return Err("something failed in get tryed 3 times".into());
		}

		let credential_vec: Vec<String> = match register("credential") {
			Ok(d) => d,
			Err(d) => {
				println!("credential error: {}", d);
				return Err("credential error, check console".to_string());
			}
		};

		let credential = credential_vec
			.into_iter()
			.next()
			.ok_or_else(|| "empty credential".to_string())?;

		let client = Client::new();

		let response = client
			.request(Method::GET, &url)
			.header("Credencial", credential)
			.send()
			.await
			.map_err(|e| e.to_string())?;

		let status = response.status();
		match status {
			StatusCode::OK => response
				.json::<serde_json::Value>()
				.await
				.map_err(|e| e.to_string()),

			StatusCode::UNAUTHORIZED => {
				println!("credential expired, trying re-validate");

				let d: Vec<String> = register("user_vector").map_err(|e| e.to_string())?;

				let mut iter = d.into_iter();
				let user = iter.next().unwrap_or_default();
				let pss = iter.next().unwrap_or_default();

				let x = auth(user, pss).await.map_err(|e| e.to_string())?;
				if !x {
					return Err("failed to refresh token".to_string());
				}

				println!("refreshed token, re-calling");
				get_inner(attemp + 1, url).await
			}

			_ => Err(format!("status unexpected: {}", status)),
		}
	})
}