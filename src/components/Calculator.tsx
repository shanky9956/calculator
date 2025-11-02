
import React, { useState, useEffect, useCallback } from 'react';
import './Calculator.css';

interface CalculationHistory {
  expression: string;
  result: string;
}

const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [isScientific, setIsScientific] = useState(false);
  const [memory, setMemory] = useState(0);
  const [error, setError] = useState('');

  // Keyboard event handler
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
      inputNumber(key);
    } else if (key === '.') {
      inputDecimal();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      inputOperation(key);
    } else if (key === 'Enter' || key === '=') {
      calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
      clearDisplay();
    } else if (key === 'Backspace') {
      backspace();
    }
  }, [display, previousValue, operation, waitingForNewValue]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const inputNumber = (num: string) => {
    if (waitingForNewValue) {
      setDisplay(num);
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
    setError('');
  };

  const inputDecimal = () => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clearDisplay = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
    setError('');
  };

  const allClear = () => {
    clearDisplay();
    setHistory([]);
    setMemory(0);
  };

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculateValue(currentValue, inputValue, operation);

      if (newValue === null) {
        setError('Math Error');
        return;
      }

      const result = String(newValue);
      addToHistory(`${currentValue} ${operation} ${inputValue}`, result);
      
      setDisplay(result);
      setPreviousValue(newValue);
    }

    setWaitingForNewValue(true);
    setOperation(nextOperation);
  };

  const calculateValue = (firstValue: number, secondValue: number, operation: string): number | null => {
    switch (operation) {
      case '+':
        return firstValue + secondValue;
      case '-':
        return firstValue - secondValue;
      case '*':
        return firstValue * secondValue;
      case '/':
        return secondValue !== 0 ? firstValue / secondValue : null;
      case '^':
        return Math.pow(firstValue, secondValue);
      default:
        return secondValue;
    }
  };

  const calculate = () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const newValue = calculateValue(previousValue, inputValue, operation);
      
      if (newValue === null) {
        setError('Math Error');
        return;
      }

      const result = String(newValue);
      addToHistory(`${previousValue} ${operation} ${inputValue}`, result);
      
      setDisplay(result);
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
    }
  };

  const calculateScientific = (func: string) => {
    const value = parseFloat(display);
    let result: number;

    try {
      switch (func) {
        case 'sin':
          result = Math.sin(value * Math.PI / 180);
          break;
        case 'cos':
          result = Math.cos(value * Math.PI / 180);
          break;
        case 'tan':
          result = Math.tan(value * Math.PI / 180);
          break;
        case 'asin':
          result = Math.asin(value) * 180 / Math.PI;
          break;
        case 'acos':
          result = Math.acos(value) * 180 / Math.PI;
          break;
        case 'atan':
          result = Math.atan(value) * 180 / Math.PI;
          break;
        case 'log':
          result = value > 0 ? Math.log10(value) : NaN;
          break;
        case 'ln':
          result = value > 0 ? Math.log(value) : NaN;
          break;
        case 'sqrt':
          result = value >= 0 ? Math.sqrt(value) : NaN;
          break;
        case 'square':
          result = value * value;
          break;
        case 'factorial':
          result = factorial(value);
          break;
        case 'reciprocal':
          result = value !== 0 ? 1 / value : NaN;
          break;
        case 'negate':
          result = -value;
          break;
        case 'exp':
          result = Math.exp(value);
          break;
        default:
          return;
      }

      if (isNaN(result) || !isFinite(result)) {
        setError('Math Error');
        return;
      }

      addToHistory(`${func}(${value})`, String(result));
      setDisplay(String(result));
      setWaitingForNewValue(true);
    } catch {
      setError('Math Error');
    }
  };

  const factorial = (n: number): number => {
    if (n < 0 || n !== Math.floor(n)) return NaN;
    if (n === 0 || n === 1) return 1;
    if (n > 170) return Infinity; // Prevent overflow
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  };

  const addToHistory = (expression: string, result: string) => {
    setHistory(prev => [
      { expression, result },
      ...prev.slice(0, 99) // Keep only last 100 calculations
    ]);
  };

  const inputOperation = (op: string) => {
    performOperation(op);
  };

  const toggleSign = () => {
    if (display !== '0') {
      setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
    }
  };

  const percentage = () => {
    const value = parseFloat(display) / 100;
    setDisplay(String(value));
  };

  const memoryStore = () => {
    setMemory(parseFloat(display));
    setWaitingForNewValue(true);
  };

  const memoryRecall = () => {
    setDisplay(String(memory));
    setWaitingForNewValue(true);
  };

  const memoryClear = () => {
    setMemory(0);
  };

  const memoryAdd = () => {
    setMemory(memory + parseFloat(display));
    setWaitingForNewValue(true);
  };

  const Button: React.FC<{
    onClick: () => void;
    className?: string;
    children: React.ReactNode;
  }> = ({ onClick, className = '', children }) => (
    <button className={`calc-button ${className}`} onClick={onClick}>
      {children}
    </button>
  );

  return (
    <div className="calculator-container">
      <div className="calculator">
        <div className="calc-header">
          <h2>Advanced Calculator</h2>
          <button 
            className="toggle-mode"
            onClick={() => setIsScientific(!isScientific)}
          >
            {isScientific ? 'Basic' : 'Scientific'}
          </button>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="display-section">
          <div className="memory-display">
            {memory !== 0 && <span className="memory-indicator">M</span>}
          </div>
          <div className="display">
            {display}
          </div>
          {operation && previousValue !== null && (
            <div className="sub-display">
              {previousValue} {operation}
            </div>
          )}
        </div>

        {isScientific ? (
          <div className="button-grid scientific">
            <div className="memory-section">
              <Button onClick={memoryClear} className="memory-btn">MC</Button>
              <Button onClick={memoryRecall} className="memory-btn">MR</Button>
              <Button onClick={memoryAdd} className="memory-btn">M+</Button>
              <Button onClick={memoryStore} className="memory-btn">MS</Button>
            </div>
            
            <div className="scientific-section">
              <Button onClick={() => calculateScientific('sin')} className="function-btn">sin</Button>
              <Button onClick={() => calculateScientific('cos')} className="function-btn">cos</Button>
              <Button onClick={() => calculateScientific('tan')} className="function-btn">tan</Button>
              <Button onClick={() => calculateScientific('log')} className="function-btn">log</Button>
              
              <Button onClick={() => calculateScientific('asin')} className="function-btn">sin⁻¹</Button>
              <Button onClick={() => calculateScientific('acos')} className="function-btn">cos⁻¹</Button>
              <Button onClick={() => calculateScientific('atan')} className="function-btn">tan⁻¹</Button>
              <Button onClick={() => calculateScientific('ln')} className="function-btn">ln</Button>
              
              <Button onClick={() => calculateScientific('sqrt')} className="function-btn">√</Button>
              <Button onClick={() => calculateScientific('square')} className="function-btn">x²</Button>
              <Button onClick={() => calculateScientific('factorial')} className="function-btn">x!</Button>
              <Button onClick={() => performOperation('^')} className="function-btn">x^y</Button>
              
              <Button onClick={() => calculateScientific('reciprocal')} className="function-btn">1/x</Button>
              <Button onClick={() => calculateScientific('exp')} className="function-btn">eˣ</Button>
              <Button onClick={() => inputNumber('(')} className="function-btn">(</Button>
              <Button onClick={() => inputNumber(')')} className="function-btn">)</Button>
            </div>

            <div className="basic-section">
              <Button onClick={allClear} className="clear-btn">AC</Button>
              <Button onClick={clearDisplay} className="clear-btn">C</Button>
              <Button onClick={backspace} className="operator-btn">⌫</Button>
              <Button onClick={() => performOperation('/')} className="operator-btn">÷</Button>
              
              <Button onClick={() => inputNumber('7')}>7</Button>
              <Button onClick={() => inputNumber('8')}>8</Button>
              <Button onClick={() => inputNumber('9')}>9</Button>
              <Button onClick={() => performOperation('*')} className="operator-btn">×</Button>
              
              <Button onClick={() => inputNumber('4')}>4</Button>
              <Button onClick={() => inputNumber('5')}>5</Button>
              <Button onClick={() => inputNumber('6')}>6</Button>
              <Button onClick={() => performOperation('-')} className="operator-btn">−</Button>
              
              <Button onClick={() => inputNumber('1')}>1</Button>
              <Button onClick={() => inputNumber('2')}>2</Button>
              <Button onClick={() => inputNumber('3')}>3</Button>
              <Button onClick={() => performOperation('+')} className="operator-btn">+</Button>
              
              <Button onClick={toggleSign} className="function-btn">±</Button>
              <Button onClick={() => inputNumber('0')}>0</Button>
              <Button onClick={inputDecimal}>.</Button>
              <Button onClick={calculate} className="equals-btn">=</Button>
            </div>
          </div>
        ) : (
          <div className="button-grid basic">
            <Button onClick={allClear} className="clear-btn">AC</Button>
            <Button onClick={clearDisplay} className="clear-btn">C</Button>
            <Button onClick={backspace} className="operator-btn">⌫</Button>
            <Button onClick={() => performOperation('/')} className="operator-btn">÷</Button>
            
            <Button onClick={() => inputNumber('7')}>7</Button>
            <Button onClick={() => inputNumber('8')}>8</Button>
            <Button onClick={() => inputNumber('9')}>9</Button>
            <Button onClick={() => performOperation('*')} className="operator-btn">×</Button>
            
            <Button onClick={() => inputNumber('4')}>4</Button>
            <Button onClick={() => inputNumber('5')}>5</Button>
            <Button onClick={() => inputNumber('6')}>6</Button>
            <Button onClick={() => performOperation('-')} className="operator-btn">−</Button>
            
            <Button onClick={() => inputNumber('1')}>1</Button>
            <Button onClick={() => inputNumber('2')}>2</Button>
            <Button onClick={() => inputNumber('3')}>3</Button>
            <Button onClick={() => performOperation('+')} className="operator-btn">+</Button>
            
            <Button onClick={toggleSign} className="function-btn">±</Button>
            <Button onClick={() => inputNumber('0')}>0</Button>
            <Button onClick={inputDecimal}>.</Button>
            <Button onClick={calculate} className="equals-btn">=</Button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="history-section">
          <div className="history-header">
            <h3>History</h3>
            <button onClick={() => setHistory([])} className="clear-history">
              Clear History
            </button>
          </div>
          <div className="history-list">
            {history.slice(0, 10).map((item, index) => (
              <div key={index} className="history-item">
                <div className="history-expression">{item.expression}</div>
                <div className="history-result">{item.result}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Calculator;
