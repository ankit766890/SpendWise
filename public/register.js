const registrationForm=document.getElementById("registerForm");
const message=document.getElementById("message");
const registerBtn=document.getElementById("registerBtn");

registrationForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    if(registerBtn.disabled) return;
    message.textContent="";
    const name=document.getElementById("name").value;
    const email=document.getElementById("email").value;
    const password=document.getElementById("password").value;
    const confirmPassword=document.getElementById("confirmPassword").value;
    const normalizedName=name.trim();
    const normalizedEmail=email.trim();
    if(password!==confirmPassword){
        message.textContent = "Passwords do not match";
        return;
    }
    registerBtn.disabled=true;
    registerBtn.textContent="Registering...";
    try{
        const response=await fetch("/api/auth/register",{
            method:"post",
            headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({name: normalizedName,
                email: normalizedEmail,
                password: password})
        });
        const data=await response.json();
        if(!response.ok || !data.success){
            message.textContent = data.message || "Registration failed";
            return;
        }
        message.textContent="Registration sucessful";
        window.location.replace("login.html");
    }
    catch(error){
        message.textContent="Something went wrong, Please try again";
    }
    finally{
        registerBtn.disabled=false;
        registerBtn.textContent="Register";
    }
});