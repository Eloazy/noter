use reqwest::{ Client, Method, StatusCode, header::CONTENT_TYPE };
use serde_json;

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