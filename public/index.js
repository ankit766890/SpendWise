const form=document.getElementById("transaction-form");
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
    try{   
        const response= await fetch("/api/transactions",{
            method:"POST",
            headers: {
            "Content-Type": "application/json"
        },
            body: JSON.stringify(transaction)
        });
        const data= await response.json();
        console.log(data);
        if(response.ok && data.success) {
            loadTransactions();
            form.reset();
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

async function deleteTransaction(id) {
    try{
        const response=await fetch(`/api/transactions/${id}`,{
            method:"DELETE"
        });
        const data=await response.json();
        console.log(data);
        if(response.ok && data.success){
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
loadTransactions();
