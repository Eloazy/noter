use reqwest::{ Client, Method, header::CONTENT_TYPE };
pub async fn post(
	u: String,
	c: String,
	b: String,
	m: String
) -> Result<(), Box<dyn std::error::Error>> {
	
	let client = Client::new();
	
	let method = match m.to_uppercase().as_str() {
		"POST" => Method::POST,
		_ => return Ok(()),
	};

	let response = client
		.request(method, u)
		.header(CONTENT_TYPE, c)
		.body(b)
		.send()
		.await?;
		
	let response_raw = response.text().await?;
    println!("Response body:\n'{}'", response_raw);

    Ok(())

}