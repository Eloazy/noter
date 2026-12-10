// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod handles;
mod service;

use handles::auth::auth;
use service::keyring::register;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            println!("║  initializing noter");
            println!("║  GitHub: https://github.com/Eloazy/noter");
            println!("╚═════════════════════════════════════════");
            println!("");

            let x = register("user_vector");
            match x {
                Ok(d) => {
                    println!("Data found in system");
                    println!("starting auth");

                    tauri::async_runtime::spawn(async move {
                        let mut iter = d.into_iter();
                        let user = iter.next().unwrap_or_default();
                        let pss = iter.next().unwrap_or_default();

                        let r = auth(user, pss).await;
                        match r {
                            Ok(_) => {
                                println!("User logged sucessfully");
                            },
                            Err(d) => {
                                println!("Auto-login Error: {}", d);
                            }
                        }    
                    });
                },
                Err(d) => {
                    println!("Error: {}", d);
                    // ignore, stay in login page
                }
            };



            let app_handle = app.handle().clone();

            tauri::async_runtime::spawn(async move {

            });

            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            auth
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
