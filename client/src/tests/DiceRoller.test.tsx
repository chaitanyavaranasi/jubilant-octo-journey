import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DiceRoller } from '../components/shared/DiceRoller';
import { CampaignProvider } from '../contexts/CampaignContext';

// Mock socket.io-client
vi.mock('socket.io-client', () => {
  return {
    io: vi.fn(() => ({
      on: vi.fn(),
      emit: vi.fn(),
      off: vi.fn(),
      close: vi.fn()
    }))
  };
});

describe('DiceRoller Component', () => {
  const renderWithProvider = (component: React.ReactElement) => {
    return render(
      <CampaignProvider>
        {component}
      </CampaignProvider>
    );
  };

  it('should render dice roller with quick roll buttons', () => {
    renderWithProvider(<DiceRoller username="TestUser" />);

    expect(screen.getByText('Dice Roller')).toBeInTheDocument();
    expect(screen.getByText('d4')).toBeInTheDocument();
    expect(screen.getByText('d6')).toBeInTheDocument();
    expect(screen.getByText('d20')).toBeInTheDocument();
  });

  it('should have custom roll input', () => {
    renderWithProvider(<DiceRoller username="TestUser" />);

    const input = screen.getByPlaceholderText('e.g., 2d20+5');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('1d20');
  });

  it('should update input when typing', () => {
    renderWithProvider(<DiceRoller username="TestUser" />);

    const input = screen.getByPlaceholderText('e.g., 2d20+5') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '2d6+3' } });

    expect(input.value).toBe('2d6+3');
  });

  it('should display result after rolling', () => {
    renderWithProvider(<DiceRoller username="TestUser" />);

    const rollButton = screen.getByText('Roll');
    fireEvent.click(rollButton);

    // Should show results
    expect(screen.getByText(/Total:/)).toBeInTheDocument();
    expect(screen.getByText(/Rolls:/)).toBeInTheDocument();
  });

  it('should quick roll when clicking dice button', () => {
    renderWithProvider(<DiceRoller username="TestUser" />);

    const d20Button = screen.getByText('d20');
    fireEvent.click(d20Button);

    // Should show results
    expect(screen.getByText(/Total:/)).toBeInTheDocument();
    expect(screen.getByText('1d20')).toBeInTheDocument();
  });
});
