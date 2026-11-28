import { useRef } from 'react';
import { useCalculator } from '../app/useCalculator';
import { AngleUnitToggle } from './components/AngleUnitToggle';
import { Display } from './components/Display';
import { ExpressionInput, type ExpressionInputHandle } from './components/ExpressionInput';
import { HistoryPanel } from './components/HistoryPanel';
import { Keypad } from './components/Keypad';
import { MemoryControls } from './components/MemoryControls';

const ERROR_ID = 'evaluation-error';

export function App() {
  const {
    input,
    updateInput,
    displayValue,
    error,
    evaluateInput,
    memoryDisplay,
    memoryLiteral,
    addMemory,
    subtractMemory,
    clearMemory,
    history,
    selectHistoryEntry,
    angleUnit,
    setAngleUnit,
  } = useCalculator();
  const inputRef = useRef<ExpressionInputHandle>(null);
  const errorView = error === null ? null : { id: ERROR_ID, message: error.message };

  return (
    <main className="calculator">
      <h1>Calculator</h1>
      <AngleUnitToggle unit={angleUnit} onChange={setAngleUnit} />
      <ExpressionInput
        ref={inputRef}
        value={input}
        onChange={updateInput}
        onEvaluate={evaluateInput}
        describedBy={errorView?.id}
      />
      <Display value={displayValue} error={errorView} />
      <MemoryControls
        memoryDisplay={memoryDisplay}
        onClear={clearMemory}
        onRecall={() => inputRef.current?.insertAtCursor(memoryLiteral)}
        onAdd={addMemory}
        onSubtract={subtractMemory}
      />
      <Keypad />
      <HistoryPanel entries={history} onSelect={selectHistoryEntry} />
    </main>
  );
}
