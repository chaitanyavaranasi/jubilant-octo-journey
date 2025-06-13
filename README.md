# Jubilant Octo Journey

A sample Python application demonstrating various performance optimization opportunities.

## Setup

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Running

```bash
python main.py
```

## Performance Analysis

This application contains several intentional inefficiencies that can be optimized:

1. **Recursive Fibonacci without memoization** - Exponential time complexity
2. **Inefficient list operations** - String concatenation and list concatenation in loops
3. **N+1 query pattern** - Simulated database calls in loops
4. **Wrong data structures** - Using lists for membership testing
5. **Inefficient file I/O** - Opening/closing files repeatedly
6. **Memory inefficiency** - Creating unnecessary intermediate data structures

See the efficiency report for detailed analysis and optimizations.
