const STORAGE_KEY = "kakeiboTransactions";

const form = document.getElementById("transaction-form");
const dateInput = document.getElementById("date");
const itemInput = document.getElementById("item");
const amountInput = document.getElementById("amount");
const transactionList = document.getElementById("transaction-list");
const totalBalance = document.getElementById("total-balance");
const totalIncome = document.getElementById("total-income");
const totalExpense = document.getElementById("total-expense");
const numberFormatter = new Intl.NumberFormat("ja-JP");

let transactions;

function isTransaction(value) {
  return value !== null
    && typeof value === "object"
    && typeof value.date === "string"
    && value.date.length > 0
    && typeof value.item === "string"
    && value.item.trim().length > 0
    && (value.type === "income" || value.type === "expense")
    && typeof value.amount === "number"
    && Number.isFinite(value.amount)
    && value.amount >= 0;
}

function loadTransactions() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (savedData === null) {
    return [];
  }

  const parsedData = JSON.parse(savedData);
  if (!Array.isArray(parsedData) || !parsedData.every(isTransaction)) {
    throw new Error("保存された家計簿データの形式が正しくありません。");
  }

  return parsedData;
}

function renderTransactions() {
  transactionList.replaceChildren();

  let income = 0;
  let expense = 0;

  for (const transaction of transactions) {
    const row = document.createElement("tr");
    const dateCell = document.createElement("td");
    const itemCell = document.createElement("td");
    const typeCell = document.createElement("td");
    const amountCell = document.createElement("td");

    dateCell.textContent = transaction.date;
    itemCell.textContent = transaction.item;
    typeCell.textContent = transaction.type === "income" ? "収入" : "支出";
    amountCell.textContent = `${numberFormatter.format(transaction.amount)} 円`;
    row.append(dateCell, itemCell, typeCell, amountCell);
    transactionList.append(row);

    if (transaction.type === "income") {
      income += transaction.amount;
    } else {
      expense += transaction.amount;
    }
  }

  totalIncome.textContent = numberFormatter.format(income);
  totalExpense.textContent = numberFormatter.format(expense);
  totalBalance.textContent = numberFormatter.format(income - expense);
}

function disableForm() {
  form.querySelectorAll("input, button").forEach((control) => {
    control.disabled = true;
  });
}

try {
  transactions = loadTransactions();
  renderTransactions();
} catch (error) {
  console.error("家計簿データを読み込めませんでした。", error);
  alert("家計簿データを読み込めませんでした。保存データを確認してください。");
  disableForm();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectedType = form.querySelector('input[name="type"]:checked');
  const amount = amountInput.valueAsNumber;
  const transaction = {
    date: dateInput.value,
    item: itemInput.value.trim(),
    type: selectedType?.value,
    amount,
  };

  if (!isTransaction(transaction)) {
    alert("日付、品目、種別、金額を正しく入力してください。");
    return;
  }

  const updatedTransactions = [...transactions, transaction];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTransactions));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
    alert("データを保存できませんでした。ブラウザーの保存領域を確認してください。");
    return;
  }

  transactions = updatedTransactions;
  renderTransactions();
  form.reset();
});
