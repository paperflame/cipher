const cipher = {
    "a": "|*-|", "b": "|>>", "c": "<", "d": "|*>",
    "e": "|*__", "f": "|*=", "g": "|..)_", "h": "|*-_|",
    "i": "-|_", "j": "-*|_", "k": "|*(/\\)", "l": "|*_",
    "m": "|*(\\\\)", "n": "|*(\\)", "o": "<(*)>",
    "p": "|*0", "q": "|*0\\", "r": "|0*\\",
    "s": "(*)", "t": "_*|", "u": "|*((|",
    "v": "|*\\((|", "w": "|*\\()/|", "x": ">(*)<",
    "y": "|\\*0", "z": "=*/"
};

const punct = {
    ",": "~./", ".": "~()", "!": "~|.", "?": "~).",
    "'": "~|", "\"": "~||", ":": "~()|", ";": "~./|",
    "(": "~[", ")": "~]",
    "@": "~@", "+": "~+", "-": "~-", "_": "~_", "=": "~="
};

const numbers = {
    "1": "^/|", "2": "^)_", "3": "^-/)",
    "4": "^/-|", "5": "^|)-", "6": "^(/-",
    "7": "^-/", "8": "^(-)", "9": "^(|", "0": "^(.)"
};

const reverse = Object.fromEntries(
    Object.entries({...cipher, ...punct, ...numbers})
    .map(([k,v]) => [v,k])
);

let history = [];

function validateSeparator(sep) {
    if (!sep) return false;
    if (sep.includes("&")) return false;
    if (/^[a-zA-Z0-9]+$/.test(sep)) return false;

    let forbidden = Object.values(cipher)
        .concat(Object.values(punct))
        .concat(Object.values(numbers))
        .join("");

    return !forbidden.includes(sep);
}

function detectMode(text, sep) {
    if (!text) return "encode";
    if (sep && text.includes(sep)) return "decode";
    if (/[|*<>]/.test(text)) return "decode";
    if (/&\d+/.test(text)) return "decode";
    return "encode";
}

function run() {
    let text = document.getElementById("text").value.trim();
    let sep = document.getElementById("sep").value;

    let mode = detectMode(text, sep);
    document.querySelector(`input[value="${mode}"]`).checked = true;

    if (mode === "encode") encode();
    else decode();
}

function encode() {
    let text = document.getElementById("text").value.trim().replace(/\n/g, " ");
    let sep = document.getElementById("sep").value;

    if (!validateSeparator(sep)) {
        showError("Invalid separator!");
        return;
    }

    let result = [];
    let i = 0;

    while (i < text.length) {
        let ch = text[i];

        if (ch === " ") {
            result.push("");
            i++;
            continue;
        }

        if (cipher[ch.toLowerCase()]) {
            let code = cipher[ch.toLowerCase()];

            if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) {
                code = "." + code;
            }

            let count = 1;
            let j = i + 1;

            while (j < text.length && text[j] === ch) {
                count++;
                j++;
            }

            result.push(code);
            if (count > 1) result.push("&" + count);

            i += count;
            continue;
        }

        if (punct[ch]) {
            result.push(punct[ch]);
            i++;
            continue;
        }

        if (numbers[ch]) {
            result.push(numbers[ch]);
            i++;
            continue;
        }

        showError("Unsupported: " + ch);
        return;
    }

    let output = result.join(sep);
    document.getElementById("text").value = output;

    history.push({type:"ENCODE", value: output});
    showToast("Encoded!");
}

function decode() {
    let text = document.getElementById("text").value.trim();
    let sep = document.getElementById("sep").value;

    if (!sep) {
        showError("Enter separator!");
        return;
    }

    let parts = text.split(sep);
    let result = "";

    for (let p of parts) {
        if (p === "") {
            result += " ";
            continue;
        }

        if (/^&\d+$/.test(p)) {
            let count = parseInt(p.slice(1));
            let last = result[result.length - 1];
            if (!last) {
                showError("Invalid repetition!");
                return;
            }
            result += last.repeat(count - 1);
            continue;
        }

        let isUpper = false;

        if (p.startsWith(".")) {
            isUpper = true;
            p = p.slice(1);
        }

        if (reverse[p]) {
            let letter = reverse[p];
            result += isUpper ? letter.toUpperCase() : letter;
        } else {
            showError("Invalid: " + p);
            return;
        }
    }

    document.getElementById("text").value = result;
    history.push({type:"DECODE", value: result});
    showToast("Decoded!");
}

function clearText() {
    document.getElementById("text").value = "";
}

function copyText() {
    navigator.clipboard.writeText(document.getElementById("text").value)
    .then(() => showToast("Copied!"));
}

function pasteText() {
    navigator.clipboard.readText().then(text => {
        document.getElementById("text").value += text;
        showToast("Pasted!");
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1500);
}

function showError(message) {
    const box = document.getElementById("text");
    box.classList.add("error");
    showToast(message);
    setTimeout(() => box.classList.remove("error"), 1500);
}

function openHistory() {
    document.getElementById("mainPage").classList.add("hidden");
    document.getElementById("historyPage").classList.remove("hidden");

    let list = document.getElementById("historyList");
    list.innerHTML = "";

    history.forEach(item => {
        let div = document.createElement("div");
        div.className = "historyItem";
        div.innerText = item.type + ": " + item.value;
        div.onclick = () => navigator.clipboard.writeText(item.value);
        list.appendChild(div);
    });
}

function backToMain() {
    document.getElementById("historyPage").classList.add("hidden");
    document.getElementById("mainPage").classList.remove("hidden");
}