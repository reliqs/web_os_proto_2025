import React, { useState } from 'react';

const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [newNumber, setNewNumber] = useState(true);

  const handleNumber = (num: string) => {
    if (newNumber) {
      setDisplay(num);
      setNewNumber(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleOperation = (op: string) => {
    const current = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(current);
    } else if (operation) {
      const result = calculate(previousValue, current, operation);
      setDisplay(String(result));
      setPreviousValue(result);
    }

    setOperation(op);
    setNewNumber(true);
  };

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return a / b;
      default:
        return b;
    }
  };

  const handleEquals = () => {
    if (operation && previousValue !== null) {
      const current = parseFloat(display);
      const result = calculate(previousValue, current, operation);
      setDisplay(String(result));
      setPreviousValue(null);
      setOperation(null);
      setNewNumber(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setNewNumber(true);
  };

  const handleDecimal = () => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
      setNewNumber(false);
    }
  };

  const Button: React.FC<{
    label: string;
    onClick: () => void;
    className?: string;
  }> = ({ label, onClick, className = '' }) => (
    <button
      onClick={onClick}
      className={`rounded-lg font-medium text-sm md:text-lg transition-colors flex items-center justify-center h-full ${className}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-theme-background p-2 md:p-4 overflow-hidden">
      {/* Display */}
      <div className="bg-theme-surface rounded-lg p-2 md:p-4 mb-2 md:mb-4 flex-shrink-0 border border-theme-border">
        <div className="text-right text-xl md:text-3xl font-mono text-theme-text break-all">
          {display}
        </div>
        {operation && previousValue !== null && (
          <div className="text-right text-xs md:text-sm text-theme-text-secondary mt-1">
            {previousValue} {operation}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-1 md:gap-2 flex-1 auto-rows-fr">
        {/* Row 1 */}
        <Button
          label="C"
          onClick={handleClear}
          className="bg-red-600 hover:bg-red-700 text-white"
        />
        <Button
          label="÷"
          onClick={() => handleOperation('÷')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />
        <Button
          label="×"
          onClick={() => handleOperation('×')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />
        <Button
          label="-"
          onClick={() => handleOperation('-')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />

        {/* Row 2 */}
        <Button
          label="7"
          onClick={() => handleNumber('7')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="8"
          onClick={() => handleNumber('8')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="9"
          onClick={() => handleNumber('9')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="+"
          onClick={() => handleOperation('+')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />

        {/* Row 3 */}
        <Button
          label="4"
          onClick={() => handleNumber('4')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="5"
          onClick={() => handleNumber('5')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="6"
          onClick={() => handleNumber('6')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="*"
          onClick={() => handleOperation('×')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />

        {/* Row 4 */}
        <Button
          label="1"
          onClick={() => handleNumber('1')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="2"
          onClick={() => handleNumber('2')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="3"
          onClick={() => handleNumber('3')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="/"
          onClick={() => handleOperation('÷')}
          className="bg-theme-primary hover:bg-theme-secondary text-white"
        />

        {/* Row 5 */}
        <Button
          label="0"
          onClick={() => handleNumber('0')}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border col-span-2"
        />
        <Button
          label="."
          onClick={handleDecimal}
          className="bg-theme-surface hover:bg-theme-border text-theme-text border border-theme-border"
        />
        <Button
          label="="
          onClick={handleEquals}
          className="bg-green-600 hover:bg-green-700 text-white"
        />
      </div>
    </div>
  );
};

export default Calculator;
