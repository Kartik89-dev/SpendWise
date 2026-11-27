const transactionForm = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transactionList");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const categorySummary = document.getElementById("categorySummary");
const messageElement = document.getElementById("message");
const clearButton = document.getElementById("clearButton");

let transactions = JSON.parse(localStorage.getItem("spendwiseTransactions")) || [];

function saveTransactions() {
    localStorage.setItem("spendwiseTransactions", JSON.stringify(transactions));
}

function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<tr><td colspan="5" class="empty-message">No transactions added yet.</td></tr>';
    }

    transactions.forEach(function(transaction) {
        const row = document.createElement("tr");
        const typeClass = transaction.type === "income" ? "income-text" : "expense-text";
        const typeName = transaction.type === "income" ? "Income" : "Expense";

        row.innerHTML = `
            <td>${escapeHTML(transaction.title)}</td>
            <td>${escapeHTML(transaction.category)}</td>
            <td class="${typeClass}">${typeName}</td>
            <td>₹${Number(transaction.amount).toFixed(2)}</td>
            <td><button class="delete-button" onclick="deleteTransaction(${transaction.id})">Delete</button></td>
        `;

        transactionList.appendChild(row);
    });

    updateSummary();
    displayCategorySummary();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return characters[character];
    });
}

function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            totalIncome = totalIncome + Number(transaction.amount);
        } else {
            totalExpense = totalExpense + Number(transaction.amount);
        }
    });

    const balance = totalIncome - totalExpense;

    incomeElement.textContent = "₹" + totalIncome.toFixed(2);
    expenseElement.textContent = "₹" + totalExpense.toFixed(2);
    balanceElement.textContent = "₹" + balance.toFixed(2);
}

function displayCategorySummary() {
    const totals = {};

    transactions.forEach(function(transaction) {
        if (transaction.type === "expense") {
            if (totals[transaction.category] === undefined) {
                totals[transaction.category] = 0;
            }
            totals[transaction.category] =
                totals[transaction.category] + Number(transaction.amount);
        }
    });

    categorySummary.innerHTML = "";
    const categories = Object.keys(totals);

    if (categories.length === 0) {
        categorySummary.innerHTML =
            '<p class="empty-message">Add an expense to see the category summary.</p>';
        return;
    }

    categories.forEach(function(category) {
        const row = document.createElement("div");
        row.className = "category-row";
        row.innerHTML = `<span>${escapeHTML(category)}</span>
                         <strong>₹${totals[category].toFixed(2)}</strong>`;
        categorySummary.appendChild(row);
    });
}

transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    if (title === "" || amount <= 0 || !Number.isFinite(amount)) {
        messageElement.textContent = "Please enter a valid description and amount.";
        return;
    }

    const newTransaction = {
        id: Date.now(),
        title: title,
        amount: amount,
        type: type,
        category: category
    };

    transactions.push(newTransaction);
    saveTransactions();
    displayTransactions();

    transactionForm.reset();
    messageElement.textContent = "Transaction added successfully.";
});

function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    displayTransactions();
    messageElement.textContent = "Transaction deleted.";
}

clearButton.addEventListener("click", function() {
    if (transactions.length === 0) {
        messageElement.textContent = "There are no transactions to clear.";
        return;
    }

    const answer = confirm("Are you sure you want to delete all transactions?");

    if (answer) {
        transactions = [];
        saveTransactions();
        displayTransactions();
        messageElement.textContent = "All transactions cleared.";
    }
});

displayTransactions();
