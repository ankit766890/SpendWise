const form=document.getElementById("transaction-form");
let editingId=null;
const dashboardContent = document.getElementById("dashboardContent");
const welcomeMessage = document.getElementById("welcomeMessage");
const logoutBtn = document.getElementById("logoutBtn");
const authMessage = document.getElementById("authMessage");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");
const incomeCountElement = document.getElementById("incomeCount");
const expenseCountElement = document.getElementById("expenseCount");
const transactionCountElement = document.getElementById("transactionCount");
const summaryMessage = document.getElementById("summaryMessage");
const categoryChartCanvas = document.getElementById("categoryChart");
const categoryChartMessage = document.getElementById("categoryChartMessage");

form.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const title=document.getElementById("title").value;
    const amount=Number(document.getElementById("amount").value);
    const type=document.getElementById("type").value;
    const category=document.getElementById("category").value;
    const date=document.getElementById("date").value;
    const description=document.getElementById("description").value;
    const transaction={
        title,
        amount,
        type,
        category,
        date,
        description
    };
    let url="/api/transactions";
    let method="POST";
    if(editingId!==null){
        url=`/api/transactions/${editingId}`;
        method="PUT";
    }
    try{   
        const response= await authenticatedFetch(url,{
            method:method,
            headers: {
            "Content-Type": "application/json"
        },
            body: JSON.stringify(transaction)
        });
        if(!response) return;
        const data= await response.json();
        if(response.ok && data.success) {
            resetForm();
            await loadTransactions();
        }
        else{
            alert(data.message);
        }
    }
    catch(error){
        console.error(error);
        alert("Something went wrong...!!");
    }
});

async function loadTransactions(){
    try{
        const response=await authenticatedFetch("/api/transactions");
        if(!response) return;
        const result=await response.json();
        if(!response.ok || !result.success){
            alert(result.message);
            return;
        }
        const transactions=result.data;

        const tableBody=document.getElementById("transaction-list");
        tableBody.textContent="";
        for(const transaction of transactions){
            const row=document.createElement("tr");
            const titleCell=document.createElement("td");
            titleCell.textContent=transaction.title;
            row.appendChild(titleCell);
            const amountCell=document.createElement("td");
            amountCell.textContent=`₹${(transaction.amount/100).toFixed(2)}`;
            row.appendChild(amountCell);
            const typeCell=document.createElement("td");
            typeCell.textContent=transaction.type;
            row.appendChild(typeCell);
            const categoryCell=document.createElement("td");
            categoryCell.textContent=transaction.category;
            row.appendChild(categoryCell);
            const dateCell=document.createElement("td");
            const formattedDate = new Date(transaction.date);
            dateCell.textContent=formattedDate.toLocaleDateString("en-IN", {timeZone: "UTC"});
            row.appendChild(dateCell);
            const descriptionCell=document.createElement("td");
            descriptionCell.textContent=transaction.description;
            row.appendChild(descriptionCell);
            const actionCell=document.createElement("td");
            const editButton=document.createElement("button");
            editButton.textContent="Edit";
            editButton.addEventListener("click",()=>{
                editTransaction(transaction);
            });
            actionCell.appendChild(editButton);
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click",()=>{
                const isConfirmed=confirm("Are you sure you want to delete this transaction?");
                if(!isConfirmed){
                    return;
                }
                deleteTransaction(transaction._id);
            });
            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            tableBody.appendChild(row);
        }
    }
    catch(error){
        console.error(error);
        alert("Failed to load transactions. Please try again.");
    }
    
}
const cancelBtn=document.getElementById("cancel-btn");
cancelBtn.addEventListener("click",()=>{
    resetForm();
});

async function deleteTransaction(id) {
    try{
        const response=await authenticatedFetch(`/api/transactions/${id}`,{
            method:"DELETE"
        });
        if(!response) return;
        const data=await response.json();
        if(response.ok && data.success){
            if(editingId===id) resetForm();
            await loadTransactions();
        }
        else{
            alert(data.message);
        }
    }
    catch(error){
        console.error(error);
        alert("Failed to delete transaction. Please try again.");
    }
}
function editTransaction(transaction){
    editingId=transaction._id;
    document.getElementById("submit-btn").textContent="Update Transaction";
    document.getElementById("title").value = transaction.title;
    document.getElementById("amount").value= transaction.amount/100;
    document.getElementById("type").value = transaction.type;
    document.getElementById("category").value = transaction.category;
    document.getElementById("date").value = new Date(transaction.date).toISOString().split("T")[0];
    document.getElementById("description").value = transaction.description;
    const cancelBtn=document.getElementById("cancel-btn");
    cancelBtn.hidden=false;
}

function resetForm(){
    form.reset();
    editingId=null;
    document.getElementById("submit-btn").textContent="Add Transaction";
    const cancelBtn=document.getElementById("cancel-btn");
    cancelBtn.hidden=true;
}
async function checkAuthentication(){
    authMessage.textContent="Checking Authentication...";
    try{
        const response=await fetch("/api/auth/me");
        if(response.status===401){
            window.location.replace("/login.html");
            return null;
        }
        const data=await response.json();
        if(!response.ok || !data.success){
            authMessage.textContent = data.message || "Authentication failed";
            return null;
        }
        authMessage.textContent="";
        return data.data;
    }
    catch(error){
        authMessage.textContent="Something went wrong, Please try again";
        return null;
    }
}

async function initializeDashboard() {
    const user = await checkAuthentication();
    if(user===null){
        return;
    }
    welcomeMessage.textContent=`Hello ${user.name}`;
    dashboardContent.hidden = false;
    await loadTransactions();
    await loadFinancialSummary();
    await loadCategoryChart();
}

logoutBtn.addEventListener("click", async () => {
    if(logoutBtn.disabled) return;
    authMessage.textContent="";
    logoutBtn.disabled=true;
    logoutBtn.textContent="Logging out...";
    try{
        const response= await fetch("/api/auth/logout",{
            method:"POST"
        });
        const data= await response.json();
        if(!response.ok || !data.success){
            authMessage.textContent="Failed to logout, please try again...";
            return;
        }
        dashboardContent.hidden=true;
        window.location.replace("/login.html");
    }
    catch(error){
        authMessage.textContent="Something went wrong. Please try again";
    }
    finally{
        logoutBtn.disabled=false;
        logoutBtn.textContent="Logout";
    }
});

async function authenticatedFetch(url, options = {}) {
    const response=await fetch (url,options);
    if( response.status===401){
        dashboardContent.hidden=true;
        window.location.replace("/login.html");
        return null;
    }
    return response;
}

const currencyFormatter= new Intl.NumberFormat("en-IN",{
    style:"currency",
    currency:"INR"
});

function formatCurrency(amountInPaise) {
    const rupees=amountInPaise/100;
    const formatted=currencyFormatter.format(rupees);
    return formatted;
}

async function loadFinancialSummary() {
    summaryMessage.textContent="Loading financial summary...";
    try {
        const response= await authenticatedFetch("/api/analytics/summary");
        if(!response) return;
        const result= await response.json();
        if(!response.ok || !result.success){
            summaryMessage.textContent="Failed to load summary";
            return;
        }
        const summary = result.data;
        totalIncomeElement.textContent = formatCurrency(summary.totalIncome);
        totalExpenseElement.textContent = formatCurrency(summary.totalExpense);
        balanceElement.textContent = formatCurrency(summary.balance);
        transactionCountElement.textContent = summary.transactionCount;
        incomeCountElement.textContent = summary.incomeCount;
        expenseCountElement.textContent = summary.expenseCount;
        summaryMessage.textContent="";
    } 
    catch (error) {
        summaryMessage.textContent="Something went wrong, please try again...";
        return;
    }
}

let categoryChartInstance = null;
const categoryColors = {
    education: "#6366f1",
    food: "#14b8a6",
    bills: "#f59e0b",
    travel: "#ec4899",
    shopping: "#3b82f6",
    salary: "#22c55e",
    others: "#8b5cf6"
};
async function loadCategoryChart() {
    categoryChartMessage.textContent="Loading expense distribution...";
    try{
        const response= await authenticatedFetch("/api/analytics/categories");
        if(!response) return;

        const result= await response.json();
        if(!response.ok || !result.success){
            categoryChartMessage.textContent="Failed to load";
            return;
        }
        const expenseData = result.data;
        if (categoryChartInstance) {
            categoryChartInstance.destroy();
            categoryChartInstance = null;
        }
        if(expenseData.length===0){
            categoryChartMessage.textContent="No expense data available";
            return;
        }
        const categories=expenseData.map(item=>item.category);
        const amounts=expenseData.map(item=>item.totalExpense/100);
        const colors=categories.map(category=>categoryColors[category] ?? "#9ca3af")
        categoryChartInstance = new Chart(categoryChartCanvas, {
            type: "doughnut",
            data: {
                labels:categories,
                datasets: [
                    {
                        label: "Expenses",
                        data:amounts,
                        backgroundColor: colors
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return currencyFormatter.format(context.raw);
                            }
                        }
                    }
                }
            }
        });
        categoryChartMessage.textContent="";
    }
    catch(error){
        categoryChartMessage.textContent="Something went wrong, please try again";
        return;
    }

}

initializeDashboard();