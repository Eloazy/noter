use keyring::Entry;

pub fn save(token: &str) -> Result<(), Box<dyn std::error::Error>>{
	let entry = Entry::new("noter", "credential").map_err(|e| e.to_string())?;

	entry.set_password(&token).map_err(|e| e.to_string())?;

	Ok(())
}

pub fn register() -> Result<(), Box<dyn std::error::Error>> {
	let entry = Entry::new("noter", "credential").map_err(|e| e.to_string())?;

	let secret = entry.get_password()
		.map_err(|e| e.to_string())?;

	let vector: Vec<String> = secret.split(",").map(|s| s.trim().to_string()).collect();
	println!("{}", secret);

	Ok(())
}