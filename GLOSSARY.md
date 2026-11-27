# Calculator

A scientific expression calculator: it evaluates **Expressions** with scientific functions, **Memory**, and **History**, exposed through a web UI over a UI-free core library.

## Language

**Expression**:
A mathematical phrase composed of numbers, operators, scientific functions, and parentheses, which the calculator evaluates to a **Value**. Input to the calculator; the central concept of the domain.
_Avoid_: formula, calculation, query

**Value**:
The number an **Expression** evaluates to, carried with full double precision.
_Avoid_: answer, result, output

**Display Value**:
The rounded form of a **Value** shown to the user, per the **Display Rule**.
_Avoid_: formatted result, rounded result

**Display Rule**:
The policy that rounds a **Value** into a **Display Value**: at most 12 significant digits, trailing zeros stripped, scientific notation outside a readable magnitude range.
_Avoid_: precision setting, formatter

**Evaluation Error**:
A classified failure of evaluating an **Expression** — syntax, division by zero, out of domain, or overflow. It never yields a **Value** or a **History Entry**.
_Avoid_: exception, failure, message

**Angle Unit**:
The unit — degrees or radians — in which trigonometric functions interpret their arguments and express their results. A calculator-wide setting; defaults to degrees.
_Avoid_: trig mode, angle mode

**Memory**:
A single register holding one **Value** across calculations and page reloads, manipulated by MC (clear), MR (recall), M+ and M− (add or subtract the current value).
_Avoid_: accumulator, memory slot, stored value

**History**:
The ordered list of completed evaluations, newest first, durable across page reloads. Each item is a **History Entry**.
_Avoid_: log, tape, journal

**History Entry**:
One record in the **History**: the **Expression** that was evaluated and the **Value** it produced. Selecting an entry restores its **Expression** to the input.
_Avoid_: record, row, item
