import React from "react";
import Calculator from "./Calculator";

export default function App(){
  return (
    <div className="app">
      <div className="calculator">
        <div className="left">
          <Calculator />
        </div>
        <aside className="right">
          <div className="panel">
            <h3 style={{marginBottom:8}}>Histórico (Últimos 20)</h3>
            <div id="history" className="history">
              {/* History rendered inside Calculator via DOM */}
            </div>
          </div>

          <div className="panel">
            <h4>Sobre</h4>
            <p className="hud-info">
              Calculadora em React — permite expressões com + - * / e parênteses.
              Cada cálculo é limitado a 20 operações. Histórico local de até 20 cálculos.
            </p>
          </div>

          <div className="panel footer">
            Feito com ♥ — protótipo. Pressione Enter para calcular, Esc para limpar.
          </div>
        </aside>
      </div>
    </div>
  );
}