
var i = 0;
var imgArray = [
    "image1.jpg",
    "image2.avif",
    "img3.webp"
];

function ndrroImg(){
    var slideshow = document.getElementById("slideshow");

    if (!slideshow) {
        return;
    }

    slideshow.src = imgArray[i];

    if (i < imgArray.length - 1) {
        i++;
    } else {
        i = 0;
    }
}

if (document.getElementById("slideshow")) {
    ndrroImg();
}

var accountPage = "account.html";

function goToAccount(){
    window.location.href = accountPage;
}

function showHome() {
    window.location.href = "index.html";
}

function showLogin() {
    window.location.href = "login.html";
}

var loginForm = document.getElementById("loginForm");
var signupBtn = document.getElementById("signupBtn");

document.querySelectorAll("[data-toggle]").forEach(function(button){
    button.addEventListener("click", function(e){
        e.preventDefault();

        var input = button.closest(".pw").querySelector("input");

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "Hide";
        } else {
            input.type = "password";
            button.textContent = "Show";
        }
    });
});

if (loginForm) {
    loginForm.addEventListener("submit", function(e){
        e.preventDefault();
        goToAccount();
    });
}

if (signupBtn) {
    signupBtn.hidden = false;

    signupBtn.addEventListener("click", function(e){
        e.preventDefault();
        window.location.href = "Register.html";
    });
}

var registerForm = document.querySelector(".auth-card form");

if (registerForm && !loginForm) {
    registerForm.addEventListener("submit", function(e){
        e.preventDefault();
        goToAccount();
    });
}

var logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function(){
        localStorage.removeItem("loggedInUser");
        localStorage.removeItem("novaSession");
        sessionStorage.clear();
        window.location.href = "login.html";
    });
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
            const card = row.dataset.card || "";
            const type = row.dataset.type || "";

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

        if (transactionCount) {
            transactionCount.textContent =
                `Showing ${filteredTransactions.length} of ${transactions.length} transactions`;
        }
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

document.addEventListener("DOMContentLoaded", function () {

    var cardsKey = "nova-cards";
    var transactionsKey = "nova-portfolio-transactions";

    var stack = document.querySelector(".pf-stack");
    var chart = document.getElementById("pfChart");
    var addForm = document.getElementById("addCardForm");
    var sendForm = document.getElementById("sendForm");
    var freezeBtn = document.getElementById("freezeBtn");
    var removeBtn = document.getElementById("removeBtn");

    if (!stack || !chart || !addForm || !sendForm) {
        return;
    }

    var savedCards = localStorage.getItem(cardsKey);
    var cards = savedCards ? JSON.parse(savedCards) : null;
    var transactions = JSON.parse(localStorage.getItem(transactionsKey)) || [];

    if (!cards) {
        cards = [
            {
                id: 1,
                name: "Travel card",
                number: "5555 1234 9876 4321",
                type: "Credit",
                balance: 4550
            },
            {
                id: 2,
                name: "Savings",
                number: "5555 1234 9876 1111",
                type: "Debit",
                balance: 5200
            },
            {
                id: 3,
                name: "Main account",
                number: "5555 1234 9876 4242",
                type: "Debit",
                balance: 2480.50
            }
        ];

        localStorage.setItem(cardsKey, JSON.stringify(cards));
    }

    var selectedCard = 3;

    function money(value) {
        return "$" + Number(value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function round2(value) {
        return Math.round(value * 100) / 100;
    }

    function esc(text) {
        return String(text).replace(/[&<>"']/g, function (ch) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
        });
    }

    function setMessage(element, text, isError) {
        if (!element) {
            return;
        }

        element.textContent = text;
        element.style.color = isError ? "#c62f2f" : "";
    }

    function findSelected() {
        return cards.find(function (card) {
            return card.id === selectedCard;
        });
    }

    function saveData() {
        localStorage.setItem(cardsKey, JSON.stringify(cards));
        localStorage.setItem(transactionsKey, JSON.stringify(transactions));
    }

    function cardClass(card) {
        if (card.name.toLowerCase().includes("travel")) {
            return "credit-travel";
        }

        if (card.name.toLowerCase().includes("saving")) {
            return "debit-savings";
        }

        if (card.type === "Credit") {
            return "credit-travel";
        }

        if (card.name.toLowerCase().includes("main")) {
            return "debit-main";
        }

        return "other-card";
    }

    function showCards() {
        var oldCards = stack.querySelectorAll(".pf-card");

        oldCards.forEach(function (card) {
            card.remove();
        });

        if (cards.length && !findSelected()) {
            selectedCard = cards[cards.length - 1].id;
        }

        var stat = stack.querySelector(".pf-stat");

        var otherCards = cards.filter(function (card) {
            return card.id !== selectedCard;
        });

        var frontCard = findSelected();

        var order = otherCards.concat(frontCard ? [frontCard] : []);

        var step = Math.min(48, Math.floor(96 / Math.max(otherCards.length, 1)));

        order.forEach(function (card, index) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "pf-card " + cardClass(card) +
                (card.frozen ? " is-frozen" : "");

            var isFront = card.id === selectedCard;
            var position = index * step;

            if (isFront) {
                position = 100;
            }

            button.style.top = position + "px";
            button.style.zIndex = index + 1;
            button.style.setProperty("--rot", isFront ? "-4deg" : "-5deg");

            button.innerHTML =
                '<span class="pf-card-name">' + esc(card.name) + '</span>' +
                '<span class="pf-card-type">' + card.type +
                (card.frozen ? " · Frozen" : "") + '</span>' +
                '<span class="pf-card-number">Balance &nbsp; •••• ' +
                card.number.replace(/\D/g, "").slice(-4) + '</span>' +
                '<span class="pf-card-balance">' + money(card.balance) + '</span>';

            button.addEventListener("click", function () {
                selectedCard = card.id;
                showCards();
            });

            stack.insertBefore(button, stat);
        });

        var count = document.getElementById("pfCount");

        if (count) {
            count.textContent =
                cards.length + (cards.length === 1 ? " card" : " cards");
        }

        var front = findSelected();

        if (freezeBtn) {
            freezeBtn.disabled = !front;
            freezeBtn.textContent = front && front.frozen ? "Unfreeze card" : "Freeze card";
        }

        if (removeBtn) {
            removeBtn.disabled = !front;
        }
    }

    function updateTotals() {
        var debit = 0;
        var credit = 0;
        var frozen = 0;

        cards.forEach(function (card) {
            var value = Number(card.balance);

            if (card.frozen) {
                frozen += value;
            } else if (card.type === "Debit") {
                debit += value;
            } else {
                credit += value;
            }
        });

        var total = debit + credit;

        var elements = {
            pfFunds: debit,
            pfPower2: total,
            "pf-power": total,
            pfDebit: debit,
            pfCredit: credit,
            pfFrozen: frozen
        };

        Object.keys(elements).forEach(function (id) {
            var element = document.getElementById(id);

            if (element) {
                element.textContent = money(elements[id]);
            }
        });

        showChart();
    }

    function showChart() {
        chart.innerHTML = "";

        var highest = Math.max(...cards.map(function (card) {
            return Number(card.balance);
        }), 1);

        cards.forEach(function (card) {
            var item = document.createElement("div");
            item.className = "pf-chart-item";

            var height = Math.max(8, Number(card.balance) / highest * 115);

            item.innerHTML =
                '<span class="pf-chart-value">' +
                money(card.balance).replace(".00", "") +
                '</span>' +
                '<div class="pf-chart-bar" style="height:' +
                height + 'px"></div>' +
                '<span class="pf-chart-name">' + esc(card.name) + '</span>';

            chart.appendChild(item);
        });
    }

    function updateSelects() {
        var from = document.getElementById("sFrom");
        var to = document.getElementById("sTo");
        var nameBox = document.getElementById("sNameBox");

        if (!from || !to || !nameBox) {
            return;
        }

        var oldFrom = from.value;

        from.innerHTML = "";
        to.innerHTML = '<option value="other">Other person</option>';

        cards.forEach(function (card) {
            var fromOption = document.createElement("option");
            fromOption.value = card.id;
            fromOption.textContent = card.name;
            from.appendChild(fromOption);

            var toOption = document.createElement("option");
            toOption.value = card.id;
            toOption.textContent = card.name;
            to.appendChild(toOption);
        });

        if (cards.some(function (card) {
            return String(card.id) === oldFrom;
        })) {
            from.value = oldFrom;
        }

        nameBox.style.display = to.value === "other" ? "flex" : "none";
    }

    function showTransactions() {
        var area = document.getElementById("pfTx");

        if (!area) {
            return;
        }

        area.innerHTML = "";

        if (transactions.length === 0) {
            area.textContent = "No transactions yet.";
            return;
        }

        transactions.slice(0, 5).forEach(function (transaction) {
            var row = document.createElement("div");
            row.className = "pf-tx-row";

            var name = document.createElement("b");
            name.textContent = transaction.name;

            var date = document.createElement("span");
            date.textContent = transaction.date;

            var amount = document.createElement("b");
            amount.textContent = transaction.amount;

            row.appendChild(name);
            row.appendChild(date);
            row.appendChild(amount);

            area.appendChild(row);
        });
    }

    addForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var name = document.getElementById("cName").value.trim();
        var number = document.getElementById("cNumri").value.trim();
        var type = document.getElementById("cType").value;
        var balanceInput = document.getElementById("cBalance");
        var balance = Number(balanceInput.value);

        var digits = number.replace(/\D/g, "");

        if (!name || digits.length < 12 || digits.length > 19 ||
            balanceInput.value.trim() === "" ||
            !Number.isFinite(balance) || balance < 0) {

            setMessage(document.getElementById("addMsg"),
                "Please enter valid card details.", true);
            return;
        }

        var newCard = {
            id: Date.now(),
            name: name,
            number: number,
            type: type,
            balance: balance,
            frozen: false
        };

        cards.push(newCard);
        selectedCard = newCard.id;

        saveData();
        showCards();
        updateTotals();
        updateSelects();

        setMessage(document.getElementById("addMsg"),
            "Card added successfully.", false);

        addForm.reset();
    });

    if (freezeBtn) {
        freezeBtn.addEventListener("click", function () {
            var card = findSelected();

            if (!card) {
                return;
            }

            card.frozen = !card.frozen;

            saveData();
            showCards();
            updateTotals();
        });
    }

    if (removeBtn) {
        removeBtn.addEventListener("click", function () {
            var card = findSelected();

            if (!card) {
                return;
            }

            if (!confirm('Remove "' + card.name + '"?')) {
                return;
            }

            cards = cards.filter(function (item) {
                return item.id !== card.id;
            });

            selectedCard = cards.length ? cards[cards.length - 1].id : null;

            saveData();
            showCards();
            updateTotals();
            updateSelects();
        });
    }

    var toSelect = document.getElementById("sTo");

    if (toSelect) {
        toSelect.addEventListener("change", function () {
            var nameBox = document.getElementById("sNameBox");

            if (nameBox) {
                nameBox.style.display = this.value === "other" ? "flex" : "none";
            }
        });
    }

    sendForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var fromId = Number(document.getElementById("sFrom").value);
        var toId = document.getElementById("sTo").value;
        var amountText = document.getElementById("sAmount").value.trim();
        var amount = Number(amountText);

        var fromCard = cards.find(function (card) {
            return card.id === fromId;
        });

        var toCard = cards.find(function (card) {
            return card.id === Number(toId);
        });

        var recipient = document.getElementById("sName").value.trim();
        var message = document.getElementById("sebdMsg");

        if (!fromCard || amountText === "" ||
            !Number.isFinite(amount) || amount <= 0) {
            setMessage(message, "Enter a valid amount.", true);
            return;
        }

        if (fromCard.frozen) {
            setMessage(message, "This card is frozen.", true);
            return;
        }

        if (fromCard.balance < amount) {
            setMessage(message, "Not enough money on this card.", true);
            return;
        }

        if (toId !== "other" && (!toCard || toCard.id === fromCard.id)) {
            setMessage(message, "Choose a different card.", true);
            return;
        }

        if (toCard && toCard.frozen) {
            setMessage(message, "The other card is frozen.", true);
            return;
        }

        if (toId === "other" && !recipient) {
            setMessage(message, "Enter the recipient's name.", true);
            return;
        }

        fromCard.balance = round2(fromCard.balance - amount);

        var transactionName;

        if (toCard) {
            toCard.balance = round2(toCard.balance + amount);
            transactionName = "Transfer to " + toCard.name;
        } else {
            transactionName = "Sent to " + recipient;
        }

        transactions.unshift({
            name: transactionName,
            date: new Date().toLocaleDateString(),
            amount: "-" + money(amount)
        });

        saveData();
        showCards();
        updateTotals();
        updateSelects();
        showTransactions();

        setMessage(message, "Money sent successfully.", false);
        sendForm.reset();

        var nameBox = document.getElementById("sNameBox");

        if (nameBox) {
            nameBox.style.display = "flex";
        }
    });

    showCards();
    updateTotals();
    updateSelects();
    showTransactions();

});
