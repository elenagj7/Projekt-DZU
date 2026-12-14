var i = 0;
var imgArray = [
    "image1.jpg",
    "image2.avif",
    "img3.webp"
];

function ndrroImg(){
    document.getElementById('slideshow').src = imgArray[i];
    if(i < imgArray.length - 1){
        i++;
    } else {
        i = 0;
    }
}

document.body.addEventListener('load', ndrroImg());


var afterLogin = "index.html";
var sessionKey = "nova-payment-v1";
var usersKey = "nova-users";

var loginForm = document.getElementById("loginForm");
var emailInput = document.getElementById("email");
var passInput = document.getElementById("pass");
var rememberBox = document.getElementById("remember");
var errorText = document.getElementById("err");
var toggleBtn = document.querySelector("[data-toggle]");
var signupBtn = document.getElementById("signupBtn");

function showError(msg){
    errorText.textContent = msg;
}

function getUsers(){
    return JSON.parse(localStorage.getItem(usersKey)) || [];
}


function hash(text){
    var h = 5381;
    for (var c of text){
        h = (h * 33 ^ c.charCodeAt(0)) >>> 0;
    }
    return String(h);
}


function startSession(account){
    var data = JSON.parse(localStorage.getItem(sessionKey)) || {};
    data.user = account;
    localStorage.setItem(sessionKey, JSON.stringify(data));
}


toggleBtn.addEventListener("click", function(){
    passInput.type = passInput.type === "password" ? "text" : "password";

    if (passInput.type === "text"){
        toggleBtn.textContent = "Hide";
    } else {
        toggleBtn.textContent = "Show";
    }
});


var savedEmail = localStorage.getItem("nova-remember");
if (savedEmail){
    emailInput.value = savedEmail;
    rememberBox.checked = true;
}

loginForm.addEventListener("submit", function(e){
    e.preventDefault();
    signupBtn.hidden = true;

    var email = emailInput.value.trim().toLowerCase();
    var pass = passInput.value;

    if (!/^\S+@\S+\.\S+$/.test(email)){
        showError("Enter a valid email address.");
        return;
    }
    if (!pass){
        showError("Enter your password.");
        return;
    }


    var account = null;
    var emailFound = false;
    var allUsers = getUsers();
    for (var k = 0; k < allUsers.length; k++){
        if (allUsers[k].email === email){
            emailFound = true;
            if (allUsers[k].pass === hash(pass)){
                account = allUsers[k];
            }
        }
    }

    if (!account){
        if (emailFound){
            showError("Wrong password.");
        } else {
            showError("No account with this email yet.");
            signupBtn.hidden = false;
        }
        return;
    }

    if (rememberBox.checked){
        localStorage.setItem("nova-remember", email);
    } else {
        localStorage.removeItem("nova-remember");
    }

    startSession(account);
    location.href = afterLogin;
});


emailInput.addEventListener("input", function(){
    signupBtn.hidden = true;
});

signupBtn.addEventListener("click", function(){
    var email = emailInput.value.trim().toLowerCase();
    var pass = passInput.value;

    if (!/^\S+@\S+\.\S+$/.test(email)){
        showError("Enter a valid email address.");
        return;
    }

    if (!pass){
        showError("Enter your password.");
        return;
    }

    var allUsers = getUsers();

    for (var k = 0; k < allUsers.length; k++){
        if (allUsers[k].email === email){
            showError("This email already has an account.");
            return;
        }
    }

    var account = { name: email.split("@")[0], email: email, pass: hash(pass) };
    allUsers.push(account);
    localStorage.setItem(usersKey, JSON.stringify(allUsers));

    startSession(account);
    location.href = afterLogin;
});

function showHome() {
    window.location.href = "index.html";
}

function showLogin() {
    window.location.href = "login.html";
}




document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("searchTransaction");
    const typeFilter = document.getElementById("typeFilter");
    const cardFilter = document.getElementById("cardFilter");
    const sortFilter = document.getElementById("sortFilter");
    const transactionList = document.getElementById("transactionList");
    const transactionCount = document.getElementById("transactionCount");

    if (!searchInput || !typeFilter || !cardFilter || !sortFilter || !transactionList) {
        return;
    }

    const transactions = Array.from(transactionList.querySelectorAll("tr"));

    function filterTransactions() {

        const searchValue = searchInput.value.toLowerCase();
        const selectedType = typeFilter.value;
        const selectedCard = cardFilter.value;
        const selectedSort = sortFilter.value;

        let filteredTransactions = transactions.filter(function (row) {

            const name = row.cells[0].textContent.toLowerCase();
            const card = row.dataset.card;
            const type = row.dataset.type;

            const matchesSearch =
                name.includes(searchValue) ||
                card.toLowerCase().includes(searchValue);

            const matchesType =
                selectedType === "all" || type === selectedType;

            const matchesCard =
                selectedCard === "all" || card === selectedCard;

            return matchesSearch && matchesType && matchesCard;
        });

        filteredTransactions.sort(function (a, b) {
            const dateA = Number(a.dataset.date);
            const dateB = Number(b.dataset.date);

            return selectedSort === "newest"
                ? dateB - dateA
                : dateA - dateB;
        });

        transactionList.innerHTML = "";

        filteredTransactions.forEach(function (row) {
            transactionList.appendChild(row);
        });

        transactionCount.textContent =
            `Showing ${filteredTransactions.length} of ${transactions.length} transactions`;
    }

    searchInput.addEventListener("input", filterTransactions);
    typeFilter.addEventListener("change", filterTransactions);
    cardFilter.addEventListener("change", filterTransactions);
    sortFilter.addEventListener("change", filterTransactions);

    const urlParams = new URLSearchParams(window.location.search);
    const selectedAccount = urlParams.get("card");

    if (selectedAccount) {
        cardFilter.value = selectedAccount;
    }

    filterTransactions();

});