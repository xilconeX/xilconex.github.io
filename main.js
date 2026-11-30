const output = document.getElementById("output")
  , command = document.getElementById("command")
  , terminal = document.getElementById("terminal")
  , prompt = document.getElementById("prompt")
  , terminalAccessName = "User@Omniverse-1 >";
prompt.textContent = `${terminalAccessName} `;
let history = []
  , historyIndex = -1
  , lineDelay = 3;
const outputQueue = [];
let isPrinting = !1
  , printTimerId = null;
const startTime = Date.now()
  , startBootTime = new Date("2025-11-01")
  , commands = {
    help(e) {
        const t = e[0]?.toLowerCase();
        if (t) {
            const e = commands[t];
            if (!e || isHiddenCommand(t))
                return void print(`Command not found: ${t}`, "red");
            print(`Usage: ${t}${formatParameters(e.parameters)}`),
            e.details && print(e.details);
            const n = e.parameters.filter( ({description: e}) => e);
            return void (n.length > 0 && (print("Parameters:"),
            n.forEach(e => {
                print(`  ${formatParameter(e)}  ${e.description}`)
            }
            )))
        }
        print("Available commands:");
        const n = Object.entries(commands).filter( ([e]) => !isHiddenCommand(e)).sort( ([e], [t]) => e.localeCompare(t))
          , r = Math.max(...n.map( ([e,t]) => `${e}${formatParameters(t.parameters)}`.length));
        n.forEach( ([e,t]) => {
            print(`  ${`${e}${formatParameters(t.parameters)}`.padEnd(r)}  ${t.description || ""}`)
        }
        )
    },
    system() {
        function e(e) {
            const t = Date.now() - e.getTime()
              , n = Math.floor(t / 1e3)
              , r = Math.floor(n / 60)
              , i = Math.floor(r / 60)
              , o = Math.floor(i / 24);
            let a = "";
            return o > 0 && (a += o + "d "),
            i % 24 > 0 && (a += i % 24 + "h "),
            r % 60 > 0 && (a += r % 60 + "m "),
            a += n % 60 + "s",
            a
        }
        print("System Information:"),
        print("-------------------------------------------------------------------------------------"),
        print("  CPU             : 2x Omega-Hyperion Ω-9 Gen4 (1024 physical cores / 2048 threads)"),
        print("  Base Clock      : 8.7 GHz | Boost: 14.2 GHz (liquid-helium phase-change)"),
        print("  RAM             : 64 TB ECC GDDR8-HBM4 (stacked, 12-channel) — 1.2 TB/s bandwidth"),
        print("  GPU             : 8x NeutroCore-XR 4096-core (1024-bit) | 1.5 TB VRAM | 2.4 TB/s bandwidth"),
        print("  Storage         : 10 PB Athena-X NVMe-Optane fabric (μs latency)"),
        print("-------------------------------------------------------------------------------------"),
        print("  OS              : OmniOS v6.9.4-Hyperion Server Edition (64-bit)"),
        print("  Shell           : OmniOS LLTerminal v4.5.21"),
        print(`  Host Uptime     : ${e(new Date(startBootTime))}`),
        print(`  Terminal Uptime : ${e(new Date(startTime))}`),
        print("-------------------------------------------------------------------------------------")
    },
    archive() {
        print("Retrieving archive..."),
        window.open("https://artifyber.xyz/e")
    },
    clear() {
        output.innerHTML = "",
        killOutputProcess()
    },
    kill() {
        isPrinting || 0 !== outputQueue.length ? (killOutputProcess(),
        print("Process terminated.")) : print("No process is running.", "yellow")
    },
    date() {
        print((new Date).toString())
    },
    js(args) {
        try {
            const code = args.join(" ")
              , result = eval(code);
            void 0 !== result && print(String(result))
        } catch (e) {
            print(e.toString())
        }
    },
    super() {
        if (hasSuperAccess()) {
            print("Access already granted.", "red");
        } else {
            setSuperAccess(true);
            print("Access granted.", "green");
        }
    },
    unsuper() {
        if (!hasSuperAccess()) {
            print("Command not found: unsuper", "red");
        } else {
            setSuperAccess(false);
            print("Access removed.", "green");
        }
    },
    uptime() {
        const e = Date.now() - startTime
          , t = Math.floor(e / 1e3)
          , n = Math.floor(t / 60)
          , r = Math.floor(n / 60)
          , i = Math.floor(r / 24);
        let o = "";
        i > 0 && (o += i + "d "),
        r % 24 > 0 && (o += r % 24 + "h "),
        n % 60 > 0 && (o += n % 60 + "m "),
        o += t % 60 + "s",
        print("Uptime: " + o)
    },
    history() {
        0 !== history.length ? history.forEach( (e, t) => {
            print("  " + (t + 1) + "  " + e)
        }
        ) : print("No commands in history.")
    },
    repeat(e) {
        const t = parseInt(e[0]);
        if (isNaN(t) || t < 1 || t > 1024)
            return void print("Invalid count. Use a number between 1 and 1024.");
        const n = e.slice(1)
          , r = n.shift().toLowerCase();
        if (commands[r])
            for (let e = 0; e < t; e++)
                commands[r](n);
        else
            print(`Command not found: ${r}`)
    },
    benchmark(e) {
        const t = void 0 === e[0] ? 1e5 : Number(e[0])
          , n = void 0 === e[1] ? 5 : Number(e[1]);
        if (!Number.isInteger(t) || t < 1e3 || t > 1e7)
            return void print("Iterations must be an integer between 1,000 and 10,000,000.");
        if (!Number.isInteger(n) || n < 1 || n > 20)
            return void print("Runs must be an integer between 1 and 20.");
        print(`Benchmark: ${t.toLocaleString()} operations, ${n} runs per test`);
        let r = 0;
        [["integer arithmetic", () => {
            let e = 0;
            for (let n = 0; n < t; n++)
                e = (e + n) % 1000003;
            return e
        }
        ], ["square root", () => {
            let e = 0;
            for (let n = 0; n < t; n++)
                e += Math.sqrt(n);
            return e
        }
        ], ["trigonometry", () => {
            let e = 0;
            for (let n = 0; n < t; n++)
                e += Math.sin(n);
            return e
        }
        ]].forEach( ([e,i]) => {
            const o = [];
            for (let e = 0; e < n; e++) {
                const e = performance.now();
                r += i(),
                o.push(performance.now() - e)
            }
            o.sort( (e, t) => e - t);
            const a = o.reduce( (e, t) => e + t, 0) / n
              , s = Math.round(t / (a / 1e3));
            print(`${e}: avg ${a.toFixed(2)}ms | min ${o[0].toFixed(2)}ms | max ${o.at(-1).toFixed(2)}ms | ${s.toLocaleString()} ops/s`)
        }
        ),
        print(`Checksum: ${r.toFixed(2)}`)
    },
    reset() {
        print("Resetting terminal...", "yellow"),
        setTimeout( () => {
            window.location.reload()
        }
        , 1e3)
    }
};
const SUPER_KEY = "omniverse_super_access";

function hasSuperAccess() {
    try {
        return localStorage.getItem(SUPER_KEY) === "1";
    } catch (e) {
        return false;
    }
}

function setSuperAccess(granted) {
    try {
        if (granted) localStorage.setItem(SUPER_KEY, "1");
        else localStorage.removeItem(SUPER_KEY);
    } catch (e) {}
}

function isHiddenCommand(name) {
    return !!commands[name]?.requiresSuper && !hasSuperAccess();
}
function formatParameters(e=[]) {
    return e.map(e => ` ${formatParameter(e)}`).join("")
}
function formatParameter({name: e, required: t, variadic: n}) {
    const r = `${e}${n ? " ..." : ""}`;
    return t ? `<${r}>` : `[${r}]`
}
function hasRequiredParameters(e, t) {
    return e.parameters.filter( ({required: e}) => e).every( (e, n) => e.variadic ? t.slice(n).length > 0 : void 0 !== t[n])
}
function print(e="", t) {
    outputQueue.push({
        text: e,
        color: t
    }),
    isPrinting || (isPrinting = !0,
    printTimerId = setTimeout(printNextLine, lineDelay))
}
function printMultiLine(e="", t) {
    e.split("\n").forEach(e => {
        outputQueue.push({
            text: e,
            color: t
        })
    }
    ),
    isPrinting || (isPrinting = !0,
    printTimerId = setTimeout(printNextLine, lineDelay))
}
function killOutputProcess() {
    outputQueue.length = 0,
    null !== printTimerId && (clearTimeout(printTimerId),
    printTimerId = null),
    isPrinting = !1
}
function printCommand(e) {
    const t = document.createElement("div");
    t.textContent = e,
    output.appendChild(t),
    terminal.scrollTop = terminal.scrollHeight
}
function printNextLine() {
    const e = outputQueue.shift();
    if (void 0 === e)
        return isPrinting = !1,
        void (printTimerId = null);
    const t = document.createElement("div");
    t.textContent = e.text,
    void 0 !== e.color && (t.style.color = e.color),
    output.appendChild(t),
    terminal.scrollTop = terminal.scrollHeight,
    printTimerId = setTimeout(printNextLine, lineDelay)
}
function execute(e) {
    const t = e.trim();
    if (!t)
        return;
    history.push(t),
    historyIndex = history.length,
    printCommand(`${terminalAccessName} ${t}`);
    const n = t.split(/\s+/)
      , r = n.shift().toLowerCase()
      , i = commands[r];
    if (i) {
        if (!hasRequiredParameters(i, n))
            return void print(`Usage: ${r}${formatParameters(i.parameters)}`, "yellow");
        i(n)
    } else
        print(`Command not found: ${r}`, "red")
}
Object.assign(commands.help, {
    parameters: [{
        name: "command",
        description: "Command to describe"
    }],
    description: "Show command help",
    details: "Run help with a command name to see its usage and parameter descriptions."
}),
Object.assign(commands.system, {
    parameters: [],
    description: "Show system information"
}),
Object.assign(commands.archive, {
    parameters: [],
    description: "View archived Omniverse data"
}),
Object.assign(commands.clear, {
    parameters: [],
    description: "Clear the terminal"
}),
Object.assign(commands.kill, {
    parameters: [],
    description: "Terminate the ongoing output process"
}),
Object.assign(commands.date, {
    parameters: [],
    description: "Show the current date"
}),
Object.assign(commands.js, {
    parameters: [{
        name: "javascript",
        required: !0,
        variadic: !0,
        description: "JavaScript source code to execute"
    }],
    description: "Execute JavaScript",
    details: "Runs JavaScript in this page's context and prints a returned value."
}),
Object.assign(commands.uptime, {
    parameters: [],
    description: "Show terminal uptime"
}),
Object.assign(commands.super, {
    parameters: [],
    description: "Attempt to gain superuser access"
}),
Object.assign(commands.unsuper, {
    parameters: [],
    description: "Remove superuser access",
    requiresSuper: !0
}),
Object.assign(commands.history, {
    parameters: [],
    description: "Show command history"
}),
Object.assign(commands.repeat, {
    parameters: [{
        name: "count",
        required: !0,
        description: "Number of repetitions, from 1 to 100"
    }, {
        name: "command",
        required: !0,
        variadic: !0,
        description: "Command and its arguments to repeat"
    }],
    description: "Repeat a command",
    details: "Runs the supplied command the requested number of times."
}),
Object.assign(commands.benchmark, {
    parameters: [{
        name: "iterations",
        description: "Operations per test, from 1,000 to 10,000,000; defaults to 100,000"
    }, {
        name: "runs",
        description: "Timed runs per test, from 1 to 20; defaults to 5"
    }],
    description: "Run performance tests",
    details: "Measures integer arithmetic, square root, and trigonometry performance."
}),
Object.assign(commands.reset, {
    parameters: [],
    description: "Reset the terminal"
}),
command.addEventListener("keydown", e => {
    if (e.ctrlKey && "c" === e.key.toLowerCase())
        return e.preventDefault(),
        killOutputProcess(),
        command.textContent = "",
        void print("^C");
    if ("Enter" === e.key) {
        e.preventDefault();
        const t = command.textContent;
        return command.textContent = "",
        void execute(t)
    }
    if ("ArrowUp" !== e.key) {
        if ("ArrowDown" === e.key) {
            e.preventDefault(),
            historyIndex < history.length - 1 ? (historyIndex++,
            command.textContent = history[historyIndex] || "") : (historyIndex = history.length,
            command.textContent = "");
            const t = document.createRange()
              , n = window.getSelection()
              , r = command.childNodes[0] || command;
            return t.setStart(r, command.textContent.length),
            t.collapse(!0),
            n.removeAllRanges(),
            void n.addRange(t)
        }
    } else if (e.preventDefault(),
    history.length > 0) {
        historyIndex > 0 && historyIndex--,
        command.textContent = history[historyIndex] || "";
        const e = document.createRange()
          , t = window.getSelection()
          , n = command.childNodes[0] || command;
        e.setStart(n, command.textContent.length),
        e.collapse(!0),
        t.removeAllRanges(),
        t.addRange(e)
    }
}
),
document.addEventListener("click", () => {
    command.focus()
}
),
print("-------------------------------------------------------------------------------------", "cyan"),
print("                      ANNOUNCEMENT FROM OMNISOFT CORPORATION:", "cyan"),
print(" ", "cyan"),
print("Thank you for using Omniverse. We are currently suspending every testing program of", "cyan"),
print("this software. This decision was made to ensure the stability and security of our", "cyan"),
print("platform.", "cyan"),
print(" ", "cyan"),
print("As the Omniverse is a complex and evolving system, we have identified areas that", "cyan"),
print("require improvement and optimization. We are committed to providing a reliable", "cyan"),
print("experience for our users, and this temporary suspension will allow us to address", "cyan"),
print("these issues effectively. We are working diligently to improve the software and will", "cyan"),
print("provide updates as soon as possible.", "cyan"),
print(" ", "cyan"),
print("Your data can be accessed through the 'archive' command. Please use it to retrieve", "cyan"),
print("any important information you may need. We apologize for any inconvenience this may", "cyan"),
print("cause and appreciate your understanding and support during this time. Thank you for", "cyan"),
print("being a valued member of the Omniverse community.", "cyan"),
print(" ", "cyan"),
print("- Omniverse lead developer, Omnisoft Corporation", "cyan"),
print("-------------------------------------------------------------------------------------", "cyan"),
print(" "),
print("OmniOS LLTerminal v4.5.21 @ Copyright 2022 Omnisoft Corporation. All rights reserved."),
print("Type 'help' to see available commands."),
print(""),
command.focus();
