use keyring::Entry;

pub fn save(header: &str, token: &str) -> Result<(), Box<dyn std::error::Error>>{
	let entry = Entry::new("noter", header).map_err(|e| e.to_string())?;

	entry.set_password(&token).map_err(|e| e.to_string())?;

	Ok(())
}

pub fn register(header: &str) -> Result<Vec<String>, Box<dyn std::error::Error>> {
	let entry = Entry::new("noter", &header).map_err(|e| e.to_string())?;

	let secret = entry.get_password()
		.map_err(|e| e.to_string())?;

	let vector: Vec<String> = secret.split(",").map(|s| s.trim().to_string()).collect();
	if !vector.is_empty() {
		return Ok(vector);	
	} else {
		return Err("vector is empty".into());
	}	
}

pub fn remove(header: &str) -> Result<(), Box<dyn std::error::Error>> {
	let entry = Entry::new("noter", &header).map_err(|e| e.to_string())?;

	entry.delete_credential()
		.inspect(|_| println!("removed keyring: {}", &header))
		.map_err(|e| e.to_string())?;

	Ok(())
}