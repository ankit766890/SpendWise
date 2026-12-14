const form=document.getElementById("transaction-form");
let editingId=null;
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
        const response= await fetch(url,{
            method:method,
            headers: {
            "Content-Type": "application/json"
        },
            body: JSON.stringify(transaction)
        });
        const data= await response.json();
        console.log(data);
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
        const response=await fetch("/api/transactions");
        const result=await response.json();
        if(!response.ok || !result.success){
            alert(result.message);
            return;
        }
        const transactions=result.data;
        console.log(transactions);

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
        const response=await fetch(`/api/transactions/${id}`,{
            method:"DELETE"
        });
        const data=await response.json();
        console.log(data);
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
    console.log(editingId);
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
loadTransactions();
