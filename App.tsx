
import React, { useState } from 'react';
import { MONTH_MAP, YEAR_MAP, EXPIRATION_DAYS } from './constants';
import { BatchResult, ErrorState } from './types';

const App: React.FC = () => {
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [code, setCode] = useState('');
  const [result, setResult] = useState<BatchResult | null>(null);
  const [error, setError] = useState<ErrorState>({ hasError: false, message: '' });

  const validateAndCalculate = () => {
    setError({ hasError: false, message: '' });
    setResult(null);

    const cleanCode = code.trim().toUpperCase();

    if (cleanCode.length !== 4) {
      setError({ hasError: true, message: 'El código debe tener 4 caracteres (Ej: A014)' });
      return;
    }

    const monthChar = cleanCode[0];
    const dayStr = cleanCode.substring(1, 3);
    const yearChar = cleanCode[3];

    const year = YEAR_MAP[yearChar];
    const monthName = MONTH_MAP[monthChar];
    const day = parseInt(dayStr, 10);

    if (!year || !monthName || isNaN(day) || day < 1 || day > 31) {
      setError({ hasError: true, message: 'Formato de lote inválido. Revisa el código.' });
      return;
    }

    const monthIndex = Object.keys(MONTH_MAP).indexOf(monthChar);
    const prodDate = new Date(year, monthIndex, day);
    
    if (prodDate.getMonth() !== monthIndex) {
      setError({ hasError: true, message: 'Día no válido para este mes.' });
      return;
    }

    const expDate = new Date(prodDate);
    expDate.setDate(expDate.getDate() + EXPIRATION_DAYS);

    const monthNamesLong = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    setResult({
      rawCode: cleanCode,
      productionDate: {
        day: day.toString().padStart(2, '0'),
        month: monthName,
        year: year,
        formatted: `${day} de ${monthName} de ${year}`
      },
      expirationDate: {
        day: expDate.getDate().toString().padStart(2, '0'),
        month: monthNamesLong[expDate.getMonth()],
        year: expDate.getFullYear(),
        formatted: `${expDate.getDate()} de ${monthNamesLong[expDate.getMonth()]} de ${expDate.getFullYear()}`
      }
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      validateAndCalculate();
    }
  };

  const isOptimal = () => {
    if (!result) return false;
    const today = new Date();
    today.setHours(0,0,0,0);
    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const expDate = new Date(result.expirationDate.year, months.indexOf(result.expirationDate.month), parseInt(result.expirationDate.day));
    return today < expDate;
  };

  if (showDisclaimer) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-900">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.6)] overflow-hidden border border-slate-700 animate-fade-in">
          <div className="bg-[#002147] p-8 text-center border-b-[8px] border-[#C5A059]">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/5 rounded-2xl mb-4 border border-[#C5A059]/30 shadow-2xl">
              <i className="fas fa-triangle-exclamation text-[#C5A059] text-4xl"></i>
            </div>
            <h1 className="text-white font-black uppercase tracking-[0.15em] text-lg">Aviso Importante</h1>
          </div>
          <div className="p-8 text-center space-y-8">
            <p className="text-[#002147] text-xl font-black italic uppercase leading-tight">
              (Esta app no aplica para productos con fecha de caducidad impresa)
            </p>
            <button 
              onClick={() => setShowDisclaimer(false)}
              className="w-full bg-[#002147] text-white font-black py-5 rounded-2xl text-lg uppercase tracking-widest hover:bg-slate-900 transition-all shadow-xl active:scale-95"
            >
              Continuar
            </button>
          </div>
          <div className="bg-slate-50 p-4 text-center">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Grupo Modelo EVV - Control de Calidad</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-900">
      <div className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.6)] overflow-hidden border border-slate-700 animate-fade-in">
        <div className="bg-[#002147] p-8 sm:p-10 text-center border-b-[8px] border-[#C5A059] relative">
          <div className="absolute top-4 right-4 opacity-5">
            <i className="fas fa-beer-mug-empty text-white text-7xl"></i>
          </div>
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/5 backdrop-blur-sm rounded-2xl mb-4 border border-[#C5A059]/30 shadow-2xl rotate-3">
            <i className="fas fa-beer-mug-empty text-[#C5A059] text-5xl"></i>
          </div>
          <h1 className="text-white font-black uppercase tracking-[0.15em] text-xl">Calculadora de Caducidad</h1>
          <h2 className="text-[#C5A059] text-3xl font-black italic mt-1 tracking-tight">Grupo Modelo EVV</h2>
        </div>

        <div className="p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Ingresa Código de Lote</label>
            <div className="relative">
              <input 
                type="text" 
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={handleKeyPress}
                className="w-full p-6 text-6xl sm:text-7xl text-center font-black bg-slate-50 border-4 border-slate-100 rounded-[2rem] focus:border-[#C5A059] focus:bg-white outline-none text-[#002147] shadow-inner"
                placeholder="A014"
              />
            </div>
          </div>

          <button onClick={validateAndCalculate} className="group w-full bg-[#002147] text-white font-black py-6 rounded-2xl text-xl uppercase tracking-widest hover:bg-slate-900 transition-all flex items-center justify-center space-x-4 active:scale-[0.98]">
            <i className="fas fa-bolt text-[#C5A059]"></i>
            <span>Calcular Vigencia</span>
          </button>

          {error.hasError && (
            <div className="p-4 bg-red-600 text-white text-center font-black rounded-xl animate-bounce shadow-lg">
              {error.message}
            </div>
          )}

          {result && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-8 bg-gradient-to-b from-[#fffbf0] to-white border-2 border-[#C5A059]/30 rounded-[2.5rem] text-center shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#002147] via-[#C5A059] to-[#002147]"></div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">La fecha de caducidad es:</p>
                <p className="text-4xl font-black text-[#002147]">{result.expirationDate.day} <span className="font-serif italic text-2xl font-normal text-[#C5A059]">de</span> {result.expirationDate.month}</p>
                <p className="text-7xl font-black text-[#002147] mt-1 drop-shadow-sm">{result.expirationDate.year}</p>
                
                <div className="mt-6 pt-5 border-t border-slate-100 flex justify-between items-center px-2 text-left">
                  <div>
                    <span className="text-[9px] font-black text-slate-300 uppercase block tracking-widest">Producido el</span>
                    <span className="text-xs font-black text-slate-600">{result.productionDate.formatted}</span>
                  </div>
                  <div className="px-4 py-1.5 bg-[#C5A059]/10 rounded-full border border-[#C5A059]/30">
                    <span className="text-[10px] font-black text-[#C5A059] uppercase tracking-tighter">Ciclo 360 Días</span>
                  </div>
                </div>
              </div>

              <div className={`p-6 rounded-[2rem] border-4 text-center shadow-2xl transition-all ${isOptimal() ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-rose-50 border-rose-500 text-rose-700'}`}>
                <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center mb-2 ${isOptimal() ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                    <i className={`fas ${isOptimal() ? 'fa-check' : 'fa-xmark'}`}></i>
                </div>
                <p className="text-3xl font-black uppercase italic">{isOptimal() ? 'Producto Óptimo' : 'Producto Caducado'}</p>
              </div>

              <div className="text-center pt-4">
                <p className="text-sm font-black text-[#C5A059] uppercase tracking-[0.25em] drop-shadow-sm animate-pulse">
                  BY Efraín Vázquez
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-50 p-8 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-6 text-[9px] text-slate-400 font-bold uppercase tracking-widest">
            <div className="border-r border-slate-200 pr-4">A-L: Ene - Dic</div>
            <div className="pl-4">4: 2024, 5: 2025... (0-9)</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
