import { useCalculator } from '../app/useCalculator';
import { AngleUnitToggle } from './components/AngleUnitToggle';
import { Display } from './components/Display';
import { ExpressionInput } from './components/ExpressionInput';
import { HistoryPanel } from './components/HistoryPanel';
import { Keypad } from './components/Keypad';
import { MemoryControls } from './components/MemoryControls';

export function App() {
  const { input, setInput, displayValue, evaluateInput, memory, angleUnit } = useCalculator();

  return (
    <main className="calculator">
      <h1>Calculator</h1>
      <AngleUnitToggle unit={angleUnit} />
      <ExpressionInput value={input} onChange={setInput} onEvaluate={evaluateInput} />
      <Display value={displayValue} />
      <MemoryControls memory={memory} />
      <Keypad />
      <HistoryPanel />
    </main>
  );
}
