import React, { useEffect, useRef, useState } from "react";

/*
  Calculator component:
  - Expression input by buttons or keyboard.
  - Validates allowed characters.
  - Limits up to 20 operator occurrences per evaluation.
  - Handles % by converting "N%" -> (N/100).
  - Keeps history array (max 20) with timestamp, clickable to reuse.
*/

const MAX_OPERATIONS = 20;
const MAX_HISTORY = 20;

const BUTTONS = [
  { label: "(", value: "(" },
  { label: ")", value: ")" },
  { label: "C", value: "clear", style: "control" },
  { label: "⌫", value: "back" },

  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "÷", value: "/" },

  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "×", value: "*" },

  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "-", value: "-" },

  { label: "0", value: "0", style: "wide" },
  { label: ".", value: "." },
  { label: "%", value: "%" },
  { label: "+", value: "+" },

  { label: "+/-", value: "neg" , style: "control" },
  { label: "=", value: "enter", style: "wide" }
];

function nowString(){
  const d = new Date();
  return d.toLocaleTimeString();
}

// simple validator: only allow digits, operators, parentheses, dot and percent and spaces
function isAllowedExpression(expr){
  return /^[0-9+\-*/().%\s]+$/.test(expr);
}

// convert occurrences like 50% -> (50/100)
function replacePercentages(expr){
  // replace number% with (number/100)
  return expr.replace(/(\d+(\.\d+)?)%/g, function(_, n){
    return `(${n}/100)`;
  });
}

// count operations: count operator chars + - * / %
function countOperations(expr){
  const matches = expr.match(/[+\-*/%]/g);
  return matches ? matches.length : 0;
}

// evaluate expression safely after validation
function evaluateExpression(expr){
  if(!expr || typeof expr !== "string") throw new Error("Expressão vazia");
  if(!isAllowedExpression(expr)) throw new Error("Caracteres inválidos");
  const opCount = countOperations(expr);
  if(opCount > MAX_OPERATIONS) throw new Error(`Máximo de ${MAX_OPERATIONS} operações permitido (tem ${opCount})`);
  // handle percent
  const transformed = replacePercentages(expr);
  // final safety check: ensure again only allowed chars after replacement
  if(!/^[0-9+\-*/().\s]+$/.test(transformed)) throw new Error("Expressão inválida após conversão");
  // evaluate
  try{
    const fn = new Function(`return ${transformed}`);
    const val = fn();
    if(typeof val === "number" && !isFinite(val)) throw new Error("Resultado não finito");
    return val;
  }catch(e){
    throw new Error("Erro ao calcular: " + (e.message || e));
  }
}

export default function Calculator(){
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState(() => {
    try{
      const raw = localStorage.getItem("calc_history_v1");
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      return [];
    }
  });
  const exprRef = useRef("");
  const resultRef = useRef("");
  const displayHistoryRef = useRef(null);

  useEffect(()=>{ exprRef.current = expr; }, [expr]);
  useEffect(()=>{ resultRef.current = result; }, [result]);

  useEffect(()=>{
    localStorage.setItem("calc_history_v1", JSON.stringify(history));
    const container = document.getElementById("history");
    if(container){
      container.innerHTML = "";
      history.forEach((h, idx) => {
        const el = document.createElement("div");
        el.className = "history-item";
        el.title = "Clique para recarregar";
        el.innerHTML = `<div class="history-expr">${h.expr}</div><div class="history-res">${h.result}</div><div style="font-size:11px;color:var(--muted)">${h.time}</div>`;
        el.addEventListener("click", ()=> {
          setExpr(h.expr);
          setResult(h.result);
        });
        container.appendChild(el);
      });
    }
  }, [history]);

  // handle keyboard input
  useEffect(()=>{
    function onKeyDown(e){
      if(e.key === "Enter"){ e.preventDefault(); handleEnter(); return; }
      if(e.key === "Escape"){ e.preventDefault(); handleClear(); return; }
      if(e.key === "Backspace"){ e.preventDefault(); handleBackspace(); return; }
      const allowedKeys = "0123456789+-*/().%";
      if(allowedKeys.includes(e.key)){
        e.preventDefault();
        appendToExpr(e.key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return ()=> window.removeEventListener("keydown", onKeyDown);
  }, []);

  function pushHistory(entry){
    setHistory(prev => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY);
      return next;
    });
  }

  function appendToExpr(s){
    const normalized = s.replace('×','*').replace('÷','/');
    setExpr(prev => prev + normalized);
  }

  function handleButton(value){
    if(value === "clear") return handleClear();
    if(value === "back") return handleBackspace();
    if(value === "enter") return handleEnter();
    if(value === "neg") return handleToggleNeg();
    appendToExpr(value);
  }

  function handleClear(){
    setExpr("");
    setResult("");
  }

  function handleBackspace(){
    setExpr(prev => prev.slice(0, -1));
  }

  function handleToggleNeg(){
    const m = expr.match(/(.*?)(-?\d+(\.\d+)?)$/);
    if(m){
      const before = m[1] || "";
      const num = m[2] || "";
      if(num.startsWith("-")){
        setExpr(before + num.slice(1));
      } else {
        setExpr(before + "-" + num);
      }
    } else {
      setExpr(prev => prev + "-");
    }
  }

  function handleEnter(){
    const expression = expr.trim();
    if(!expression){
      setResult("");
      return;
    }
    try{
      const val = evaluateExpression(expression);
      const display = (typeof val === "number") ? (Math.round((val + Number.EPSILON) * 1e12) / 1e12).toString() : String(val);
      setResult(display);
      pushHistory({ expr: expression, result: display, time: nowString() });
    }catch(err){
      setResult("Erro: " + err.message);
    }
  }

  return (
    <div style={{display:'flex', flexDirection:'column', gap:12}}>
      <div className="display" role="region" aria-label="Display da calculadora">
        <div className="expression" aria-live="polite">{expr || "0"}</div>
        <div className="result" aria-live="polite">{result || ""}</div>
      </div>

      <div className="keypad" role="toolbar" aria-label="Teclado da calculadora">
        {BUTTONS.map((b, idx) => (
          <button
            key={idx}
            className={`key ${b.style || ""}`}
            onPointerDown={(e)=>{ e.preventDefault(); e.currentTarget.classList.add('active'); handleButton(b.value); }}
            onPointerUp={(e)=>{ e.preventDefault(); e.currentTarget.classList.remove('active'); }}
            onPointerCancel={(e)=>{ e.currentTarget.classList.remove('active'); }}
            onPointerLeave={(e)=>{ e.currentTarget.classList.remove('active'); }}
            title={typeof b.value === "string" ? b.value : ''}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div style={{display:'flex', gap:8, justifyContent:'space-between', alignItems:'center'}}>
        <div className="hud-info">Operações por cálculo permitidas: {MAX_OPERATIONS} | Histórico: {history.length}/{MAX_HISTORY}</div>
        <div style={{fontSize:13, color:'var(--muted)'}}>Use Enter para calcular — Esc para limpar</div>
      </div>
    </div>
  );
}