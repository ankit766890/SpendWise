const loginForm=document.getElementById("loginForm");
const loginBtn=document.getElementById("loginBtn");
const message=document.getElementById("message");

loginForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    if(loginBtn.disabled) return;
    message.textContent="";
    const email=document.getElementById("email").value;
    const password=document.getElementById("password").value;
    const normalizedEmail=email.trim();
    loginBtn.disabled=true;
    loginBtn.textContent="Logging in...";

    try{
        const response=await fetch("/api/auth/login", {
            method:"post",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: normalizedEmail,
                password: password
            })
        });
        const data=await response.json();
        if(!response.ok || !data.success){
            message.textContent = data.message || "Login failed";
            return;
        }
        window.location.replace("/index.html");
    }
    catch(error){
        message.textContent="Something went wrong, Please try again";
    }
    finally{
        loginBtn.disabled=false;
        loginBtn.textContent="Login";
    }
});